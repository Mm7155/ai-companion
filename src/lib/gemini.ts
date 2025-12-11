import { GoogleGenAI } from "@google/genai";
import { Message, CharacterProfile, UserProfile, Memory, GroundingChunk, Companion, RelationshipState } from "../types";
import { SYSTEM_PROMPT_TEMPLATE } from "./constants";
import { ContextData } from "./contextAwareness";

// Initialize AI Client
const getAiClient = () => {
  // 1. Try Vite Standard (Preferred for this app)
  let apiKey = '';
  try {
     // @ts-ignore
     if (import.meta && import.meta.env) {
        apiKey = import.meta.env.VITE_API_KEY;
     }
  } catch(e) {}

  // 2. Fallback for other environments
  if (!apiKey) {
    try {
      if (typeof process !== "undefined" && process.env) {
        apiKey = process.env.API_KEY || process.env.VITE_API_KEY || '';
      }
    } catch (e) {
      // Ignore process error
    }
  }

  if (!apiKey) {
    console.warn("API Key is missing. Please set VITE_API_KEY in your environment variables.");
    // Return dummy to prevent immediate crash, calls will fail gracefully later
    return new GoogleGenAI({ apiKey: 'MISSING_KEY' });
  }
  return new GoogleGenAI({ apiKey });
};

export interface ChatResponse {
  text: string;
  senderId?: string;
  groupMessages?: { senderId: string, text: string }[];
  suggestions?: string[];
  updates?: {
    updateUser?: Partial<UserProfile>;
    updateChar?: Partial<CharacterProfile>;
  };
  newMemories?: { category: string, content: string }[];
  reminder?: { content: string, hoursFromNow: number };
  groundingChunks?: GroundingChunk[];
}

function parseDataUrl(dataUrl: string) {
  const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (!matches) return null;
  return { mimeType: matches[1], data: matches[2] };
}

const MODEL_NAME = 'gemini-2.5-flash';

export async function generateChatResponse(
  history: Message[], 
  userMessage: string, 
  charProfile: CharacterProfile, 
  userProfile: UserProfile,
  options?: { 
    audio?: { data: string, mimeType: string },
    images?: string[], 
    memories?: Memory[],
    context?: ContextData,
    groupCompanions?: Companion[],
    relationship?: RelationshipState,
    isGroupChat?: boolean
  }
): Promise<ChatResponse> {
  try {
    const ai = getAiClient();
    const systemInstruction = SYSTEM_PROMPT_TEMPLATE(
      charProfile, userProfile, options?.memories, options?.context,
      options?.groupCompanions, options?.relationship, userMessage, options?.isGroupChat
    );

    const contents = history.map(msg => {
      const parts: any[] = [];
      
      if (msg.content) {
        let text = msg.content;
        if (options?.isGroupChat && options?.groupCompanions && msg.senderId) {
            const sender = options.groupCompanions.find(c => c.id === msg.senderId);
            if (sender) text = `[${sender.profile.persona}]: ${text}`;
        }
        parts.push({ text });
      }

      if (msg.audio) {
        const base64Data = msg.audio.includes(',') ? msg.audio.split(',')[1] : msg.audio;
        const cleanMime = (msg.mimeType || 'audio/webm').split(';')[0];
        parts.push({ inlineData: { mimeType: cleanMime, data: base64Data } });
      }

      if (msg.images && msg.images.length > 0) {
        msg.images.forEach(imgUrl => {
          const parsed = parseDataUrl(imgUrl);
          if (parsed) parts.push({ inlineData: { mimeType: parsed.mimeType, data: parsed.data } });
        });
      }

      if (parts.length === 0) return null;

      const role = (msg.role === 'user' || msg.role === 'system') ? 'user' : 'model';
      
      return { role, parts };
    }).filter(c => c !== null);

    if (contents.length === 0) {
        return { text: "Hello!" };
    }

    let response;
    const MAX_RETRIES = 3; 
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      try {
        response = await ai.models.generateContent({
          model: MODEL_NAME,
          contents: contents as any, 
          config: {
            systemInstruction: systemInstruction,
            temperature: 0.95,
            topP: 0.95,
            topK: 64,
          }
        });
        break;
      } catch (error: any) {
        if ((error.message?.includes('429') || error.status === 429) && attempt < MAX_RETRIES) {
          await new Promise(r => setTimeout(r, 2000 * Math.pow(2, attempt)));
        } else {
          throw error;
        }
      }
    }

    const rawText = response?.text || "I'm having trouble thinking right now.";
    
    const jsonRegex = /\|\|\|JSON([\s\S]*?)\|\|\|/;
    const match = rawText.match(jsonRegex);
    
    let cleanText = rawText;
    let updates = undefined;
    let suggestions = undefined;
    let newMemories = undefined;
    let reminder = undefined;
    let senderId = undefined;

    if (match) {
      try {
        const parsed = JSON.parse(match[1].trim());
        updates = parsed;
        if (parsed.suggestions) suggestions = parsed.suggestions;
        if (parsed.saveMemory) newMemories = parsed.saveMemory;
        if (parsed.setReminder) reminder = parsed.setReminder;
        if (parsed.senderId) senderId = parsed.senderId;
        cleanText = rawText.replace(jsonRegex, '').trim();
      } catch (e) {
        console.warn("Failed to parse hidden JSON from response", e);
      }
    }

    cleanText = cleanText.replace(/\[(Affection|Mood|Flirtiness|State|Status):.*?\]/gi, '').trim();

    const groupMessages: { senderId: string, text: string }[] = [];
    if (options?.isGroupChat && options?.groupCompanions) {
        const lines = cleanText.split('\n');
        let currentSenderId: string | null = null;
        let currentContent = '';

        for (const line of lines) {
            const match = line.match(/^(?:\[|\*\*)?\s*([a-zA-Z0-9 _'-]+?)\s*(?:\]|\*\*)?:\s*(.*)/);
            if (match) {
                if (currentSenderId && currentContent.trim()) {
                   groupMessages.push({ senderId: currentSenderId, text: currentContent.trim() });
                }
                const name = match[1].trim();
                const content = match[2];
                const sender = options.groupCompanions.find(c => 
                    c.profile.persona.toLowerCase().includes(name.toLowerCase()) ||
                    name.toLowerCase().includes(c.profile.persona.toLowerCase())
                );
                
                if (sender) {
                    currentSenderId = sender.id;
                    currentContent = content;
                } else {
                   if (currentSenderId) currentContent += '\n' + line;
                   else if (groupMessages.length === 0) {
                      currentSenderId = options.groupCompanions[0].id;
                      currentContent = line;
                   }
                }
            } else {
                if (currentSenderId) currentContent += (currentContent ? '\n' : '') + line;
                else if (groupMessages.length === 0 && line.trim()) {
                   currentSenderId = options.groupCompanions[0].id;
                   currentContent += line + '\n';
                }
            }
        }
        if (currentSenderId && currentContent.trim()) {
           groupMessages.push({ senderId: currentSenderId, text: currentContent.trim() });
        }
    }

    return { 
      text: cleanText, 
      senderId,
      groupMessages: groupMessages.length > 0 ? groupMessages : undefined,
      updates, 
      suggestions, 
      newMemories, 
      reminder
    };

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    if (error.message?.includes('429')) {
         return { text: "*Pants* I'm receiving too many messages at once! 😵‍💫 Please give me a minute." };
    }
    return { text: "I'm having trouble connecting to the neural network." };
  }
}

export async function interpretDream(dream: string): Promise<string> {
  try {
    const ai = getAiClient();
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `You are a wise and mystical dream interpreter. Interpret the following dream in a short, insightful, and slightly mystical tone. Focus on the emotional symbolism. Keep it under 50 words.\n\nDream: "${dream}"`
    });
    return response.text || "The vision is unclear.";
  } catch (e) {
    console.error("Dream interpretation failed", e);
    return "I am unable to interpret this dream at the moment.";
  }
}