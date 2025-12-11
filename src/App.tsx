import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MoreVertical, Send, Mic, Image as ImageIcon, X, Pin, Reply, Brain, Trash2, Gamepad2, Heart, Sparkles as SparklesIcon, Book, Bell, Shield, EyeOff, Share2, Mic2, BarChart2, Search, FolderOpen, Gift as GiftIcon, Clapperboard, HelpCircle, Plus, Palette, ChevronLeft, Users, Phone, Video, Info, Sticker, Camera, Menu, ArrowLeft, UserPlus, Grid, Lock, Check, MessageSquare } from 'lucide-react';
import { Message, CharacterProfile, UserProfile, ThemeConfig, Memory, MemoryCategory, RelationshipState, JournalEntry, Reminder, NotificationConfig, SecurityConfig, AccessibilityConfig, Gift, ChatFolder, Companion, ChatSession } from './types';
import { ChatMessage } from './components/ChatMessage';
import { SettingsModal } from './components/SettingsModal';
import { AppearanceModal } from './components/AppearanceModal';
import { MemoryModal } from './components/MemoryModal';
import { ActivitiesModal } from './components/ActivitiesModal';
import { RelationshipModal } from './components/RelationshipModal';
import { JournalModal } from './components/JournalModal';
import { SecurityModal } from './components/SecurityModal';
import { LockScreen } from './components/LockScreen';
import { ExportModal } from './components/ExportModal';
import { StatsModal } from './components/StatsModal';
import { OrganizationModal } from './components/OrganizationModal';
import { TaggingModal } from './components/TaggingModal';
import { GiftModal } from './components/GiftModal';
import { RoleplayConfigModal } from './components/RoleplayConfigModal';
import { HelpModal } from './components/HelpModal';
import { CreateCompanionModal } from './components/CreateCompanionModal';
import { CharacterDetailsModal } from './components/CharacterDetailsModal';
import { TypingIndicator } from './components/TypingIndicator';
import { Particles } from './components/Particles';
import { Avatar } from './components/Avatar';
import { DEFAULT_COMPANIONS, DEFAULT_USER_PROFILE, DEFAULT_CHARACTER_PROFILE, PERSONALITY_TEMPLATES } from './lib/constants';
import { DEFAULT_THEME_CONFIG, THEMES } from './lib/themes';
import { INITIAL_RELATIONSHIP_STATE, XP_VALUES, ACHIEVEMENTS, checkStreak, getLevelInfo } from './lib/relationship';
import { generateChatResponse, interpretDream } from './lib/gemini';
import { getTimeContext, fetchLocalWeather, ContextData } from './lib/contextAwareness';
import { TRANSLATIONS } from './lib/translations';

// --- CONFIG DEFAULTS ---
const DEFAULT_NOTIFICATIONS: NotificationConfig = { proactiveMessages: true, morningGreeting: true, eveningCheckin: true, reminders: true, inactivityThreshold: 24 };
const DEFAULT_SECURITY: SecurityConfig = { isEnabled: false, pin: '0000', autoLockMinutes: 5, decoyMode: false, incognito: false, blurPreview: false, panicButton: false };
const DEFAULT_ACCESSIBILITY: AccessibilityConfig = { language: 'en', largeText: false, highContrast: false, reduceMotion: false, screenReaderEnabled: false };

// Helper to format dates intelligently for the chat list
const formatChatListDate = (timestamp: number) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 3600 * 24));

  if (diffDays === 0 && date.getDate() === now.getDate()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else if (diffDays === 0 || diffDays === 1) {
    return 'Yesterday';
  } else if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' });
  } else {
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
};

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const App: React.FC = () => {
  // --- STATE ---
  // Core Data
  const [companions, setCompanions] = useState<Companion[]>(() => {
    try {
      const saved = localStorage.getItem('companions');
      return saved ? JSON.parse(saved) : DEFAULT_COMPANIONS;
    } catch (e) {
      console.error("Failed to load companions", e);
      return DEFAULT_COMPANIONS;
    }
  });

  const [chats, setChats] = useState<Record<string, ChatSession>>(() => {
    try {
      const saved = localStorage.getItem('chats');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error("Failed to load chats", e);
    }
    
    // Initialize default direct chats
    const initialChats: Record<string, ChatSession> = {};
    DEFAULT_COMPANIONS.forEach(c => {
      initialChats[c.id] = {
        id: c.id,
        type: 'direct',
        participantIds: [c.id],
        messages: [{ id: 'init', role: 'assistant', content: `Hi! I'm ${c.profile.persona}.`, timestamp: Date.now() }],
        lastMessageTimestamp: Date.now()
      };
    });
    return initialChats;
  });

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'chat'>('list'); // Navigation State
  const [editingCompanionId, setEditingCompanionId] = useState<string | null>(null); // For Character Details

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem('user_profile');
      return saved ? JSON.parse(saved) : DEFAULT_USER_PROFILE;
    } catch { return DEFAULT_USER_PROFILE; }
  });

  // Configs
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('theme_config');
      return saved ? JSON.parse(saved) : DEFAULT_THEME_CONFIG;
    } catch { return DEFAULT_THEME_CONFIG; }
  });
  const [notifConfig, setNotifConfig] = useState<NotificationConfig>(() => {
    try { return JSON.parse(localStorage.getItem('notif_config') || JSON.stringify(DEFAULT_NOTIFICATIONS)); } catch { return DEFAULT_NOTIFICATIONS; }
  });
  const [securityConfig, setSecurityConfig] = useState<SecurityConfig>(() => {
    try { return JSON.parse(localStorage.getItem('security_config') || JSON.stringify(DEFAULT_SECURITY)); } catch { return DEFAULT_SECURITY; }
  });
  const [accessibilityConfig, setAccessibilityConfig] = useState<AccessibilityConfig>(() => {
    try { return JSON.parse(localStorage.getItem('access_config') || JSON.stringify(DEFAULT_ACCESSIBILITY)); } catch { return DEFAULT_ACCESSIBILITY; }
  });

  // Journal State
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem('journal_entries');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  // UI State
  const [isLocked, setIsLocked] = useState(false);
  const [isAppBlurred, setIsAppBlurred] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [typingStatus, setTypingStatus] = useState<string | null>(null); // Name of who is typing
  const [isPlusMenuOpen, setIsPlusMenuOpen] = useState(false);
  const [showGroupCreator, setShowGroupCreator] = useState(false);
  
  // Group Creator State (Controlled)
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupMembers, setNewGroupMembers] = useState<Set<string>>(new Set());

  // Modals
  const [activeModal, setActiveModal] = useState<string | null>(null); // 'settings', 'appearance', etc.
  const [taggingMessage, setTaggingMessage] = useState<Message | null>(null);
  const [quoteMessage, setQuoteMessage] = useState<Message | null>(null);
  const [notification, setNotification] = useState<{title: string, msg: string, icon?: any} | null>(null);
  
  // Media & Context
  const [isRecording, setIsRecording] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [weather, setWeather] = useState<string | undefined>(undefined);
  const [activeParticleOverride, setActiveParticleOverride] = useState<'rain' | 'confetti' | 'hearts' | 'sparkles' | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);

  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const mimeTypeRef = useRef<string>('audio/webm');
  const timerIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const plusMenuRef = useRef<HTMLDivElement>(null);

  // Security Timers
  const lastActivityRef = useRef<number>(Date.now());

  // Helpers
  const currentTheme = THEMES[themeConfig.themeId] || THEMES['ocean'];
  const t = (key: keyof typeof TRANSLATIONS['en']) => TRANSLATIONS[accessibilityConfig.language]?.[key] || TRANSLATIONS['en'][key];
  const isDark = currentTheme.mode === 'dark';
  
  // Active Data Derivation
  // Safety check: Ensure chat exists
  const activeChat = useMemo(() => {
     if (!activeChatId || !chats[activeChatId]) return null;
     return chats[activeChatId];
  }, [activeChatId, chats]);

  const activeCompanions = useMemo(() => {
    if (!activeChat) return [];
    return activeChat.participantIds.map(id => companions.find(c => c.id === id)).filter((c): c is Companion => !!c);
  }, [activeChat, companions]);
  
  // Single active companion for Direct chats (for settings etc), safe fallback
  const primaryCompanion = activeCompanions.length > 0 ? activeCompanions[0] : undefined;
  
  // Companion being edited
  const editingCompanion = useMemo(() => {
     return companions.find(c => c.id === editingCompanionId) || null;
  }, [companions, editingCompanionId]);

  // --- EFFECTS ---
  
  // SECURITY: Blur Preview on Window Blur
  useEffect(() => {
    if (!securityConfig.blurPreview) return;
    
    const onBlur = () => setIsAppBlurred(true);
    const onFocus = () => setIsAppBlurred(false);
    
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, [securityConfig.blurPreview]);

  // SECURITY: Auto-Lock Timer
  useEffect(() => {
    const updateActivity = () => { lastActivityRef.current = Date.now(); };
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('touchstart', updateActivity);
    window.addEventListener('click', updateActivity);

    const checkInterval = setInterval(() => {
       if (securityConfig.isEnabled && securityConfig.autoLockMinutes > 0 && !isLocked) {
          const elapsed = Date.now() - lastActivityRef.current;
          if (elapsed > securityConfig.autoLockMinutes * 60 * 1000) {
             setIsLocked(true);
          }
       }
    }, 5000);

    return () => {
       window.removeEventListener('mousemove', updateActivity);
       window.removeEventListener('keydown', updateActivity);
       window.removeEventListener('touchstart', updateActivity);
       window.removeEventListener('click', updateActivity);
       clearInterval(checkInterval);
    };
  }, [securityConfig, isLocked]);

  // PERSISTENCE (With Incognito Filtering)
  useEffect(() => { localStorage.setItem('companions', JSON.stringify(companions)); }, [companions]);
  
  useEffect(() => { 
    // Filter transient (incognito) messages before saving
    const secureChats = JSON.parse(JSON.stringify(chats));
    Object.keys(secureChats).forEach(key => {
       secureChats[key].messages = secureChats[key].messages.filter((m: Message) => !m.isTransient);
    });
    localStorage.setItem('chats', JSON.stringify(secureChats)); 
  }, [chats]);
  
  useEffect(() => { localStorage.setItem('user_profile', JSON.stringify(userProfile)); }, [userProfile]);
  useEffect(() => { localStorage.setItem('theme_config', JSON.stringify(themeConfig)); }, [themeConfig]);
  useEffect(() => { localStorage.setItem('journal_entries', JSON.stringify(journalEntries)); }, [journalEntries]);
  useEffect(() => { localStorage.setItem('security_config', JSON.stringify(securityConfig)); }, [securityConfig]);

  useEffect(() => {
    if (securityConfig.isEnabled) setIsLocked(true);
    if (!localStorage.getItem('has_seen_help')) { setActiveModal('help'); localStorage.setItem('has_seen_help', 'true'); }
    
    // Fetch context data on mount
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(async (position) => {
        const w = await fetchLocalWeather(position.coords.latitude, position.coords.longitude);
        setWeather(w);
      }, (err) => console.log("Geolocation denied"));
    }
  }, []);

  // Scroll to bottom when messages change or typing starts
  useEffect(() => {
     if (activeChatId && (view === 'chat' || window.innerWidth >= 768)) {
        // Small timeout to allow layout to paint (especially images)
        setTimeout(scrollToBottom, 100);
     }
  }, [activeChat?.messages.length, typingStatus, activeChatId, view]);

  // Clear input when switching chats
  useEffect(() => {
    setInputValue('');
    setReplyingTo(null);
    setPendingImage(null);
    setTypingStatus(null);
  }, [activeChatId]);

  // Click outside listener for menus
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target as Node) && !(e.target as Element).closest('button[data-toggle="plus-menu"]')) {
        setIsPlusMenuOpen(false);
      }
    };
    if (isPlusMenuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isPlusMenuOpen]);

  // Notification cleanup
  useEffect(() => {
    if (notification) {
      const t = setTimeout(() => setNotification(null), 3000);
      return () => clearTimeout(t);
    }
  }, [notification]);

  // --- HANDLERS ---

  const scrollToBottom = () => {
     if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
     }
  };

  const handleCreateCompanion = (name: string, templateId: string, avatarEmoji: string, gender: string) => {
    const newId = `comp_${Date.now()}`;
    const template = PERSONALITY_TEMPLATES[templateId] || DEFAULT_CHARACTER_PROFILE;
    
    const newCompanion: Companion = {
      id: newId,
      profile: { 
        ...DEFAULT_CHARACTER_PROFILE, 
        ...template, 
        persona: name,
        gender,
        avatar: { type: 'emoji', emoji: avatarEmoji, useDynamicMood: true }
      },
      relationship: INITIAL_RELATIONSHIP_STATE,
      memory: [],
      journal: [],
      reminders: []
    };

    setCompanions(prev => [...prev, newCompanion]);
    
    // Create direct chat
    const newChat: ChatSession = {
      id: newId,
      type: 'direct',
      participantIds: [newId],
      messages: [{ id: 'init', role: 'assistant', content: `Hello! I'm ${name}. Nice to meet you!`, timestamp: Date.now() }],
      lastMessageTimestamp: Date.now()
    };
    
    setChats(prev => ({ ...prev, [newId]: newChat }));
    setActiveChatId(newId);
    setView('chat');
  };

  const createGroupChat = (name: string, selectedIds: string[]) => {
    const newId = `group_${Date.now()}`;
    const newChat: ChatSession = {
      id: newId,
      type: 'group',
      name,
      participantIds: selectedIds,
      messages: [{ id: 'init', role: 'assistant', content: `Welcome to the group chat!`, timestamp: Date.now() }],
      lastMessageTimestamp: Date.now()
    };
    setChats(prev => ({ ...prev, [newId]: newChat }));
    setActiveChatId(newId);
    setView('chat');
    setShowGroupCreator(false);
    // Reset Group Creator State
    setNewGroupName('');
    setNewGroupMembers(new Set());
  };

  const updateCompanion = (id: string, updates: Partial<Companion>) => {
    setCompanions(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const updateProfile = (id: string, updates: Partial<CharacterProfile>) => {
    setCompanions(prev => prev.map(c => c.id === id ? { ...c, profile: { ...c.profile, ...updates } } : c));
  };
  
  const updateRelationship = (id: string, updates: Partial<RelationshipState>) => {
    setCompanions(prev => prev.map(c => c.id === id ? { ...c, relationship: { ...c.relationship, ...updates } } : c));
  };

  const executeSendMessage = async (text: string, images?: string[]) => {
    if ((!text.trim() && (!images || !images.length)) || !activeChatId) return;
    
    const currentChatId = activeChatId;
    // Safety check in case chat was deleted
    if (!chats[currentChatId]) return;

    const isGroup = chats[currentChatId].type === 'group';
    
    const newMsg: Message = { 
      id: Date.now().toString(), 
      role: 'user', 
      content: text, 
      timestamp: Date.now(), 
      images, 
      replyToId: replyingTo?.id,
      isTransient: securityConfig.incognito // Flag for incognito mode
    };

    // Optimistic Update
    setChats(prev => ({
      ...prev,
      [currentChatId]: {
        ...prev[currentChatId],
        messages: [...prev[currentChatId].messages, newMsg],
        lastMessageTimestamp: Date.now()
      }
    }));

    // Handle XP / Relationship logic
    let interactionType: 'message' | 'image' | 'love' = 'message';
    if (images && images.length > 0) interactionType = 'image';
    if (text.toLowerCase().includes('love')) interactionType = 'love';
    
    if (isGroup) {
       chats[currentChatId].participantIds.forEach(pid => handleInteraction(pid, interactionType));
    } else {
       if (primaryCompanion) handleInteraction(primaryCompanion.id, interactionType);
    }

    setInputValue(''); 
    setPendingImage(null); 
    setReplyingTo(null); 
    
    // Initial Typing State
    // REALISM FIX: Only show typing immediately for direct chats. 
    // In group chats, we wait for the AI to decide *who* speaks to avoid generic "Someone is typing"
    if (!isGroup && primaryCompanion) {
       setTypingStatus(primaryCompanion.profile.persona);
    } else {
       setTypingStatus(null); 
    }

    try {
      const chat = chats[currentChatId];
      const contextData = { ...getTimeContext(), weather };
      
      let response;
      if (chat.type === 'group') {
        const groupComps = chat.participantIds.map(id => companions.find(c => c.id === id)).filter((c): c is Companion => !!c);
        if (groupComps.length > 0) {
          response = await generateChatResponse([...chat.messages, newMsg], text, groupComps[0].profile, userProfile, {
            context: contextData,
            groupCompanions: groupComps,
            isGroupChat: true
          });
        }
      } else {
        const comp = companions.find(c => c.id === chat.id);
        if (comp) {
          // Pass ALL companions even in direct chat so the AI knows who other characters are if referenced
          // But mark the primary as the main one for the profile
          response = await generateChatResponse([...chat.messages, newMsg], text, comp.profile, userProfile, {
            context: contextData,
            memories: comp.memory,
            relationship: comp.relationship,
            groupCompanions: companions, // Pass full list for awareness of others
            isGroupChat: false
          });
        }
      }

      if (response) {
        // Handle State Updates (User/Char profile updates)
        if (response.updates) {
           if (response.updates.updateUser) setUserProfile(p => ({...p, ...response.updates?.updateUser}));
           if (response.senderId) {
              if (response.updates.updateChar) updateProfile(response.senderId, response.updates.updateChar);
           } else if (!isGroup && primaryCompanion && response.updates.updateChar) {
              updateProfile(primaryCompanion.id, response.updates.updateChar);
           }
        }

        // --- GROUP CHAT LOGIC: STAGGERED RESPONSES ---
        if (isGroup && response.groupMessages && response.groupMessages.length > 0) {
             setTypingStatus(null); // Ensure clean slate

             // Sequential Processing Queue
             const processGroupQueue = async (index: number) => {
                if (index >= response.groupMessages!.length) {
                   setTypingStatus(null);
                   return;
                }

                // Safety: Stop if user switched chats
                if (activeChatId !== currentChatId) return;

                const gMsg = response.groupMessages![index];
                const sender = companions.find(c => c.id === gMsg.senderId);
                const senderName = sender?.profile.persona || "Someone";

                // 1. Show WHO is typing (Realistic turn-taking)
                setTypingStatus(senderName);

                // 2. Calculate Realistic Delay
                const speedFactor = sender?.profile.responseSpeed || 30; 
                const baseDelay = gMsg.text.length * (20 + (speedFactor * 0.3));
                const thinkingTime = 600 + (Math.random() * 800);
                const totalDelay = Math.min(Math.max(baseDelay + thinkingTime, 1000), 7000); // Min 1s, Max 7s

                await new Promise(r => setTimeout(r, totalDelay));

                // 3. Add Message
                const aiMsg: Message = {
                    id: (Date.now()).toString(),
                    role: 'assistant',
                    content: gMsg.text,
                    timestamp: Date.now(),
                    senderId: gMsg.senderId,
                    groundingChunks: response.groundingChunks,
                    isTransient: securityConfig.incognito
                };

                // Check if we are still in the same chat
                setChats(prev => {
                    if (!prev[currentChatId]) return prev; // Chat might have been deleted
                    return {
                        ...prev,
                        [currentChatId]: {
                           ...prev[currentChatId],
                           messages: [...prev[currentChatId].messages, aiMsg],
                           lastMessageTimestamp: Date.now()
                        }
                    }
                });

                // 4. Short pause between speakers for realism
                if (index < response.groupMessages!.length - 1) {
                   setTypingStatus(null); // Clear previous typist during pause
                   await new Promise(r => setTimeout(r, 800)); // slightly longer pause between turns
                }

                // 5. Process Next
                processGroupQueue(index + 1);
             };

             processGroupQueue(0);

        } else {
           // --- SINGLE CHAT LOGIC ---
           const responseLen = response.text.length || 50;
           // Calculate delay based on response speed
           const speedFactor = primaryCompanion?.profile.responseSpeed || 30;
           const delayMs = Math.min(Math.max(responseLen * (20 + speedFactor * 0.2), 1000), 6000);
           
           // Keep showing typing
           await new Promise(r => setTimeout(r, delayMs));

           const aiMsg: Message = {
              id: (Date.now() + 1).toString(),
              role: 'assistant',
              content: response.text,
              timestamp: Date.now(),
              senderId: response.senderId,
              groundingChunks: response.groundingChunks,
              isTransient: securityConfig.incognito
            };
    
            setChats(prev => ({
              ...prev,
              [currentChatId]: {
                ...prev[currentChatId],
                messages: [...prev[currentChatId].messages, aiMsg],
                lastMessageTimestamp: Date.now()
              }
            }));
            setTypingStatus(null);
        }
      } else {
        throw new Error("No response from AI");
      }

    } catch (e) {
      console.error(e);
      const errorMsg: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again later.",
        timestamp: Date.now(),
        isError: true
      };
      setChats(prev => ({
        ...prev,
        [currentChatId]: { ...prev[currentChatId], messages: [...prev[currentChatId].messages, errorMsg] }
      }));
      setTypingStatus(null);
    }
  };

  const handleRegenerate = (msgId: string) => {
    if (!activeChatId) return;
    const chat = chats[activeChatId];
    const index = chat.messages.findIndex(m => m.id === msgId);
    if (index === -1) return;
    
    // Remove error message and retry
    const history = chat.messages.slice(0, index);
    const lastUserMsg = [...history].reverse().find(m => m.role === 'user');
    
    if (lastUserMsg) {
       setChats(prev => ({
         ...prev,
         [activeChatId]: { ...prev[activeChatId], messages: history }
       }));
       executeSendMessage(lastUserMsg.content, lastUserMsg.images);
    }
  };

  const handleInteraction = (companionId: string, type: 'message' | 'image' | 'voice' | 'game' | 'love' | 'gift', giftXp = 0) => {
    setCompanions(prev => prev.map(comp => {
      if (comp.id !== companionId) return comp;

      let xpGain = giftXp; // Gifts pass custom XP
      const newStats = { ...comp.relationship.stats };
      const today = new Date().toISOString().split('T')[0];
      
      if (type === 'message') { newStats.messagesSent++; xpGain += XP_VALUES.MESSAGE; }
      else if (type === 'image') { newStats.imagesShared++; xpGain += XP_VALUES.IMAGE_SHARE; }
      else if (type === 'voice') { newStats.voiceNotesSent++; xpGain += XP_VALUES.VOICE_NOTE; }
      else if (type === 'game') { newStats.gamesPlayed++; xpGain += XP_VALUES.PLAY_GAME; }
      else if (type === 'love') { newStats.loveYous++; xpGain += XP_VALUES.SHARE_FEELING; }
      else if (type === 'gift') { newStats.giftsSent++; }

      const streakStatus = checkStreak(newStats.lastInteractionDate);
      if (streakStatus === 'increment') newStats.streakDays++;
      else if (streakStatus === 'reset') newStats.streakDays = 1;
      newStats.lastInteractionDate = today;

      const newXP = comp.relationship.xp + xpGain;
      
      const unlocked = [...comp.relationship.achievements];
      ACHIEVEMENTS.forEach(ach => {
        if (!unlocked.includes(ach.id) && ach.condition(newStats, { ...comp.relationship, xp: newXP, stats: newStats })) {
           unlocked.push(ach.id);
           setNotification({ title: `Achievement for ${comp.profile.persona}!`, msg: ach.title, icon: ach.icon });
        }
      });

      return {
        ...comp,
        relationship: {
          ...comp.relationship,
          xp: newXP,
          stats: newStats,
          achievements: unlocked,
          level: getLevelInfo(newXP).current.level
        }
      };
    }));
  };

  const handleSendAudio = async (blob: Blob) => {
    if (!activeChatId) return;
    setTypingStatus("Recording...");
    
    try {
        const base64 = await blobToBase64(blob);
        const rawMime = blob.type || mimeTypeRef.current || 'audio/webm';
        const mime = rawMime.split(';')[0];
        
        const currentChatId = activeChatId;
        const newMsg: Message = { 
          id: Date.now().toString(), 
          role: 'user', 
          content: '', 
          audio: base64, 
          mimeType: mime,
          timestamp: Date.now(), 
          isTransient: securityConfig.incognito
        };
        
        setChats(prev => ({
          ...prev,
          [currentChatId]: {
            ...prev[currentChatId],
            messages: [...prev[currentChatId].messages, newMsg],
            lastMessageTimestamp: Date.now()
          }
        }));
        
        if (primaryCompanion) handleInteraction(primaryCompanion.id, 'voice');
        else if (chats[currentChatId].type === 'group') {
           chats[currentChatId].participantIds.forEach(id => handleInteraction(id, 'voice'));
        }
        
        const chat = chats[currentChatId]; 
        const updatedHistory = [...chat.messages, newMsg];
        const contextData = { ...getTimeContext(), weather };
        let response;
        
        // Typing status logic for audio
        if (chat.type !== 'group' && primaryCompanion) {
             setTypingStatus(primaryCompanion.profile.persona);
        } else {
             setTypingStatus(null);
        }

        if (chat.type === 'group') {
           const groupComps = chat.participantIds.map(id => companions.find(c => c.id === id)).filter((c): c is Companion => !!c);
           if(groupComps.length > 0) {
              response = await generateChatResponse(updatedHistory, "", groupComps[0].profile, userProfile, {
                 context: contextData,
                 groupCompanions: groupComps,
                 isGroupChat: true,
                 audio: { data: base64.split(',')[1], mimeType: mime }
              });
           }
        } else {
           const comp = companions.find(c => c.id === chat.id);
           if (comp) {
              response = await generateChatResponse(updatedHistory, "", comp.profile, userProfile, {
                 context: contextData,
                 memories: comp.memory,
                 relationship: comp.relationship,
                 groupCompanions: companions, 
                 isGroupChat: false,
                 audio: { data: base64.split(',')[1], mimeType: mime }
              });
           }
        }
        
        if (response) {
           setTypingStatus(null);
           // Handle Response
           if (chat.type === 'group' && response.groupMessages && response.groupMessages.length > 0) {
               // Simple bulk add for audio to avoid complexity in this snippet
               const msgsToAdd: Message[] = [];
               let timestampOffset = 0;
               for (const gMsg of response.groupMessages) {
                   msgsToAdd.push({
                      id: (Date.now() + timestampOffset).toString(),
                      role: 'assistant',
                      content: gMsg.text,
                      timestamp: Date.now() + timestampOffset,
                      senderId: gMsg.senderId,
                      groundingChunks: response.groundingChunks,
                      isTransient: securityConfig.incognito
                   });
                   timestampOffset += 1000;
               }
               setChats(prev => ({
                  ...prev,
                  [currentChatId]: {
                     ...prev[currentChatId],
                     messages: [...prev[currentChatId].messages, ...msgsToAdd],
                     lastMessageTimestamp: Date.now()
                  }
               }));
           } else {
               const aiMsg: Message = {
                  id: (Date.now() + 1).toString(),
                  role: 'assistant',
                  content: response.text,
                  timestamp: Date.now(),
                  isTransient: securityConfig.incognito,
                  senderId: response.senderId
               };
               
               setChats(prev => ({
                  ...prev,
                  [currentChatId]: {
                     ...prev[currentChatId],
                     messages: [...prev[currentChatId].messages, aiMsg],
                     lastMessageTimestamp: Date.now()
                  }
               }));
           }
        }
    } catch(e) { console.error(e); } finally { setTypingStatus(null); }
  };

  const handleSendGift = (gift: Gift) => {
     if (activeChatId) {
        const chat = chats[activeChatId];
        if (chat.type === 'group') {
           chat.participantIds.forEach(id => handleInteraction(id, 'gift', gift.xp));
        } else if (primaryCompanion) {
           handleInteraction(primaryCompanion.id, 'gift', gift.xp);
        }

        setActiveParticleOverride(gift.particleEffect);
        setTimeout(() => setActiveParticleOverride(null), 5000);
        executeSendMessage(`[GIFT: ${gift.name}]`);
        setNotification({ title: "Gift Sent!", msg: `You sent ${gift.name}`, icon: gift.icon });
        setActiveModal(null);
     }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
     if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (ev) => {
           setPendingImage(ev.target?.result as string);
           setIsPlusMenuOpen(false);
        };
        reader.readAsDataURL(file);
     }
  };
  
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/aac'];
      let selectedMimeType = 'audio/webm';
      
      for (const type of mimeTypes) {
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(type)) {
          selectedMimeType = type;
          break;
        }
      }

      mimeTypeRef.current = selectedMimeType;
      const options = MediaRecorder.isTypeSupported(selectedMimeType) ? { mimeType: selectedMimeType } : undefined;
      const mediaRecorder = new MediaRecorder(stream, options);
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (e) => { 
          if (e.data.size > 0) audioChunksRef.current.push(e.data); 
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      setRecordingDuration(0);
      timerIntervalRef.current = window.setInterval(() => setRecordingDuration(p => p + 1), 1000);
    } catch (err) {
      console.error("Mic error:", err);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeTypeRef.current });
        
        // Clean up tracks
        mediaRecorderRef.current?.stream.getTracks().forEach(t => t.stop());
        
        if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
        
        setIsRecording(false);
        setRecordingDuration(0);
        audioChunksRef.current = []; // Clear chunks
        
        handleSendAudio(audioBlob);
      };
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current) {
       mediaRecorderRef.current.onstop = null; // Prevent sending
       mediaRecorderRef.current.stop();
       mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
       if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
       setIsRecording(false);
       setRecordingDuration(0);
       audioChunksRef.current = [];
    }
  };

  const handleVoiceCommand = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { alert("Voice recognition not supported."); return; }
    if (isListening) { recognitionRef.current?.stop(); setIsListening(false); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = accessibilityConfig.language === 'en' ? 'en-US' : accessibilityConfig.language;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onresult = (e: any) => setInputValue(prev => prev + (prev ? ' ' : '') + e.results[0][0].transcript);
    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSaveJournal = (entry: JournalEntry) => {
     setJournalEntries(prev => {
        const idx = prev.findIndex(e => e.id === entry.id);
        if (idx >= 0) {
           const newEntries = [...prev];
           newEntries[idx] = entry;
           return newEntries;
        }
        return [...prev, entry];
     });
  };

  const handleInterpretDream = async (dream: string) => {
     return await interpretDream(dream);
  };

  const handlePanic = () => {
    setIsLocked(true);
    setSecurityConfig(prev => ({ ...prev, isEnabled: true }));
  };

  const handleFakeCall = (type: 'audio' | 'video') => {
     setNotification({ title: "Calling...", msg: `Starting ${type} call`, icon: type === 'audio' ? <Phone /> : <Video /> });
  };
  
  // Group Creator Helper
  const toggleGroupMember = (id: string) => {
    setNewGroupMembers(prev => {
       const next = new Set(prev);
       if (next.has(id)) next.delete(id);
       else next.add(id);
       return next;
    });
  };
  
  const handleCreateGroup = () => {
    if (!newGroupName.trim()) {
        alert("Please enter a group name");
        return;
    }
    if (newGroupMembers.size < 2) {
        alert("Select at least 2 companions for a group");
        return;
    }
    createGroupChat(newGroupName, Array.from(newGroupMembers));
  };
  
  // Message Action Handlers
  const handleDeleteMessage = (msgId: string) => {
      setChats(prev => {
          if (!activeChatId || !prev[activeChatId]) return prev;
          const updatedMessages = prev[activeChatId].messages.filter(m => m.id !== msgId);
          return {
              ...prev,
              [activeChatId]: {
                  ...prev[activeChatId],
                  messages: updatedMessages
              }
          };
      });
  };

  const handleReaction = (msgId: string, emoji: string) => {
      setChats(prev => {
          if (!activeChatId || !prev[activeChatId]) return prev;
          const messages = prev[activeChatId].messages.map(m => {
              if (m.id === msgId) {
                  const reactions = { ...(m.reactions || {}) };
                  if (reactions[emoji]) delete reactions[emoji];
                  else reactions[emoji] = 1; // Simplify to toggle for single user app
                  return { ...m, reactions };
              }
              return m;
          });
          return { ...prev, [activeChatId]: { ...prev[activeChatId], messages } };
      });
  };

  const handleTogglePin = (msgId: string) => {
      setChats(prev => {
          if (!activeChatId || !prev[activeChatId]) return prev;
          const messages = prev[activeChatId].messages.map(m => 
              m.id === msgId ? { ...m, isPinned: !m.isPinned } : m
          );
          return { ...prev, [activeChatId]: { ...prev[activeChatId], messages } };
      });
  };
  
  const handleToggleFavorite = (msgId: string) => {
      setChats(prev => {
          if (!activeChatId || !prev[activeChatId]) return prev;
          const messages = prev[activeChatId].messages.map(m => 
              m.id === msgId ? { ...m, isFavorite: !m.isFavorite } : m
          );
          return { ...prev, [activeChatId]: { ...prev[activeChatId], messages } };
      });
  };

  const handleEditMessage = (msgId: string, newContent: string) => {
      setChats(prev => {
          if (!activeChatId || !prev[activeChatId]) return prev;
          const messages = prev[activeChatId].messages.map(m => 
              m.id === msgId ? { ...m, content: newContent, isEdited: true } : m
          );
          return { ...prev, [activeChatId]: { ...prev[activeChatId], messages } };
      });
  };

  const updateMessageOrganization = (msgId: string, folder: string | undefined, tags: string[]) => {
    setChats(prev => {
       if (!activeChatId || !prev[activeChatId]) return prev;
       const messages = prev[activeChatId].messages.map(m => 
           m.id === msgId ? { ...m, folder, tags } : m
       );
       return { ...prev, [activeChatId]: { ...prev[activeChatId], messages } };
    });
  };

  // --- RENDERERS ---

  const renderHome = () => (
    <div className={`flex flex-col h-full ${currentTheme.bgClass} ${currentTheme.textClass}`}>
      <header className={`px-4 py-4 border-b border-white/10 ${currentTheme.uiBgClass} flex justify-between items-center sticky top-0 z-20 backdrop-blur-md`}>
        <h1 className="text-xl font-bold">Messages</h1>
        <div className="flex space-x-2">
           <button onClick={() => setActiveModal('appearance')} className="p-2 bg-white/10 rounded-full hover:bg-white/20" title="Theme Settings"><Palette size={20}/></button>
           <button onClick={() => setActiveModal('create')} className="p-2 bg-indigo-600 rounded-full text-white hover:bg-indigo-500 shadow-lg shadow-indigo-600/20"><UserPlus size={20}/></button>
           <button onClick={() => setShowGroupCreator(true)} className="p-2 bg-white/10 rounded-full hover:bg-white/20"><Users size={20}/></button>
           <button onClick={() => setActiveModal('settings')} className="p-2 bg-white/10 rounded-full hover:bg-white/20"><MoreVertical size={20}/></button>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-thin scrollbar-thumb-slate-700">
        {(Object.values(chats) as ChatSession[]).sort((a,b) => b.lastMessageTimestamp - a.lastMessageTimestamp).map(chat => {
           const isGroup = chat.type === 'group';
           const participants = chat.participantIds.map(id => companions.find(c => c.id === id)).filter((c): c is Companion => !!c);
           // Handle case where chat exists but participants deleted
           if (!isGroup && participants.length === 0) return null;
           
           const lastMsg = chat.messages[chat.messages.length - 1];
           const displayProfile = participants[0]?.profile || DEFAULT_CHARACTER_PROFILE;
           const displayName = isGroup ? (chat.name || "Group Chat") : displayProfile.persona;
           const targetCompanionId = !isGroup ? participants[0]?.id : null;

           return (
             <div key={chat.id} 
                onClick={() => { setActiveChatId(chat.id); setView('chat'); }}
                className={`flex items-center space-x-4 p-3 ${currentTheme.mode === 'dark' ? 'bg-slate-800/50 hover:bg-slate-800' : 'bg-white/60 hover:bg-white'} rounded-2xl cursor-pointer border border-white/5 transition-all active:scale-98 shadow-sm`}
             >
                <div 
                   className="relative" 
                   onClick={(e) => { 
                      if (targetCompanionId) { 
                        e.stopPropagation(); 
                        setEditingCompanionId(targetCompanionId); 
                      } 
                   }}
                >
                   {isGroup ? (
                      <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center text-white"><Users size={20}/></div>
                   ) : (
                      <Avatar profile={displayProfile} themeConfig={themeConfig} size="lg" />
                   )}
                   {/* Online Status Dot */}
                   <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-slate-900"></div>
                </div>
                
                <div className="flex-1 min-w-0">
                   <div className="flex justify-between items-baseline mb-0.5">
                      <h3 className={`font-bold truncate ${currentTheme.textClass}`}>{displayName}</h3>
                      <span className="text-xs opacity-50 whitespace-nowrap ml-2">{formatChatListDate(lastMsg.timestamp)}</span>
                   </div>
                   <p className="text-sm opacity-60 truncate pr-2">
                      {lastMsg.role === 'user' ? 'You: ' : ''}{lastMsg.content || (lastMsg.audio ? 'Voice Message 🎤' : (lastMsg.images ? 'Sent an image 📷' : 'Media'))}
                   </p>
                </div>
             </div>
           );
        })}
      </div>
    </div>
  );

  const renderChat = () => {
    if (!activeChat) return null;
    const isGroup = activeChat.type === 'group';
    const participants = activeChat.participantIds.map(id => companions.find(c => c.id === id)).filter((c): c is Companion => !!c);
    const displayProfile = participants[0]?.profile || DEFAULT_CHARACTER_PROFILE;
    const displayName = isGroup ? (activeChat.name || "Group Chat") : displayProfile.persona;
    
    return (
      <div className={`flex flex-col h-full relative ${currentTheme.bgClass} ${currentTheme.textClass}`}>
        <Particles type={activeParticleOverride || (themeConfig.showParticles ? currentTheme.particleType : 'bubbles')} active={themeConfig.showParticles || !!activeParticleOverride} />
        
        {/* Header */}
        <header className={`px-4 py-3 border-b border-white/10 ${currentTheme.uiBgClass} flex items-center justify-between sticky top-0 z-30 backdrop-blur-md`}>
           <div className="flex items-center space-x-3">
              <button onClick={() => setView('list')} className="p-2 -ml-2 rounded-full hover:bg-white/10"><ChevronLeft size={24}/></button>
              <div className="flex items-center space-x-3 cursor-pointer" onClick={() => !isGroup && setEditingCompanionId(activeChat.participantIds[0])}>
                 <div className="relative">
                    {isGroup ? (
                       <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white"><Users size={20}/></div>
                    ) : (
                       <Avatar profile={displayProfile} themeConfig={themeConfig} size="md" />
                    )}
                 </div>
                 <div>
                    <h2 className="font-bold leading-tight">{displayName}</h2>
                    <div className="text-xs opacity-60 flex items-center">
                       {isGroup ? `${participants.length} members` : (typingStatus ? 'typing...' : 'Online')}
                    </div>
                 </div>
              </div>
           </div>
           
           <div className="flex items-center space-x-1">
             {securityConfig.panicButton && (
                <button onClick={handlePanic} className="p-2 text-red-400 hover:bg-red-500/10 rounded-full" title="Panic Lock"><Shield size={20}/></button>
             )}
             <button onClick={() => handleFakeCall('audio')} className="p-2 hover:bg-white/10 rounded-full"><Phone size={20}/></button>
             <button onClick={() => handleFakeCall('video')} className="p-2 hover:bg-white/10 rounded-full"><Video size={20}/></button>
             <button onClick={() => setActiveModal('stats')} className="p-2 hover:bg-white/10 rounded-full"><BarChart2 size={20}/></button>
           </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700">
           {activeChat.messages.map((msg, index) => {
              const prevMsg = activeChat.messages[index - 1];
              // Group logic: Show name if group chat and sender changed
              const showSenderName = isGroup && !msg.role.includes('user') && (!prevMsg || prevMsg.senderId !== msg.senderId);
              const sender = companions.find(c => c.id === msg.senderId);

              // Date separator
              const showDate = !prevMsg || new Date(msg.timestamp).getDate() !== new Date(prevMsg.timestamp).getDate();
              
              return (
                 <React.Fragment key={msg.id}>
                    {showDate && (
                       <div className="flex justify-center my-4">
                          <span className="text-[10px] font-bold uppercase tracking-wider opacity-40 bg-black/20 px-2 py-1 rounded-full">
                             {new Date(msg.timestamp).toLocaleDateString()}
                          </span>
                       </div>
                    )}
                    <ChatMessage 
                       message={msg}
                       replyToMessage={msg.replyToId ? activeChat.messages.find(m => m.id === msg.replyToId) : undefined}
                       themeConfig={themeConfig}
                       theme={currentTheme}
                       senderName={showSenderName ? (sender?.profile.persona || "Someone") : undefined}
                       onReact={handleReaction}
                       onPin={handleTogglePin}
                       onFavorite={handleToggleFavorite}
                       onReply={setReplyingTo}
                       onEdit={handleEditMessage}
                       onDelete={handleDeleteMessage}
                       onRegenerate={handleRegenerate}
                       onCreateQuote={(m) => { setQuoteMessage(m); setActiveModal('export'); }}
                       onOrganize={(m) => { setTaggingMessage(m); setActiveModal('tagging'); }}
                    />
                 </React.Fragment>
              );
           })}
           
           {typingStatus && (
              <TypingIndicator themeConfig={themeConfig} theme={currentTheme} typingName={typingStatus} />
           )}
           <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className={`p-3 border-t border-white/10 backdrop-blur-md sticky bottom-0 z-30 transition-all ${
             currentTheme.headerStyle === 'imessage' && !isDark ? 'bg-gray-100/90' : 
             (currentTheme.mode === 'dark' ? 'bg-slate-900/90' : 'bg-white/90')
          }`}
        >
           {replyingTo && (
              <div className="flex justify-between items-center mb-2 px-4 py-2 bg-indigo-500/10 border-l-2 border-indigo-500 rounded text-xs">
                 <div className="truncate">Replying to <span className="font-bold">{replyingTo.role === 'user' ? 'yourself' : 'companion'}</span>: {replyingTo.content}</div>
                 <button onClick={() => setReplyingTo(null)}><X size={14}/></button>
              </div>
           )}

           {pendingImage && (
              <div className="relative inline-block mb-2 ml-4">
                 <img src={pendingImage} className="h-20 rounded-lg border border-white/20" />
                 <button onClick={() => setPendingImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1"><X size={12}/></button>
              </div>
           )}

           <div className="flex items-end space-x-2 max-w-4xl mx-auto">
             <div className="relative">
                <button 
                  data-toggle="plus-menu"
                  onClick={() => setIsPlusMenuOpen(!isPlusMenuOpen)} 
                  className={`p-2.5 rounded-full transition-transform ${isPlusMenuOpen ? 'rotate-45 bg-slate-700' : 'hover:bg-slate-700/50 text-slate-400'}`}
                >
                  <Plus size={24} />
                </button>
                
                {/* Plus Menu Popover */}
                {isPlusMenuOpen && (
                   <div 
                      ref={plusMenuRef}
                      className={`absolute bottom-full left-0 mb-4 p-4 rounded-3xl shadow-2xl border flex flex-wrap gap-4 w-64 animate-in slide-in-from-bottom-2 duration-200 z-50 ${currentTheme.uiBgClass} ${isDark ? 'border-slate-700' : 'border-gray-200'}`}
                   >
                      <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-400">
                         <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center text-white mb-1 shadow-lg"><ImageIcon size={20}/></div>
                         Photos
                      </button>
                      <button onClick={() => { setActiveModal('activities'); setIsPlusMenuOpen(false); }} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-emerald-400">
                         <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center text-white mb-1 shadow-lg"><Gamepad2 size={20}/></div>
                         Games
                      </button>
                      <button onClick={() => { setActiveModal('gift'); setIsPlusMenuOpen(false); }} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-pink-400">
                         <div className="w-12 h-12 rounded-full bg-pink-500 flex items-center justify-center text-white mb-1 shadow-lg"><GiftIcon size={20}/></div>
                         Gifts
                      </button>
                      <button onClick={() => { setActiveModal('journal'); setIsPlusMenuOpen(false); }} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-400">
                         <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white mb-1 shadow-lg"><Book size={20}/></div>
                         Journal
                      </button>
                      <button onClick={() => { setActiveModal('roleplay'); setIsPlusMenuOpen(false); }} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-orange-400">
                         <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center text-white mb-1 shadow-lg"><Clapperboard size={20}/></div>
                         Theater
                      </button>
                      <button onClick={() => { setActiveModal('memory'); setIsPlusMenuOpen(false); }} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-cyan-400">
                         <div className="w-12 h-12 rounded-full bg-cyan-500 flex items-center justify-center text-white mb-1 shadow-lg"><Brain size={20}/></div>
                         Memory
                      </button>
                       <button onClick={() => { setActiveModal('appearance'); setIsPlusMenuOpen(false); }} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-teal-400">
                         <div className="w-12 h-12 rounded-full bg-teal-500 flex items-center justify-center text-white mb-1 shadow-lg"><Palette size={20}/></div>
                         Theme
                      </button>
                      <button onClick={() => { setActiveModal('organization'); setIsPlusMenuOpen(false); }} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-400">
                         <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white mb-1 shadow-lg"><FolderOpen size={20}/></div>
                         Files
                      </button>
                   </div>
                )}
             </div>

             <input 
               type="file" 
               ref={fileInputRef} 
               onChange={handleImageSelect} 
               className="hidden" 
               accept="image/*" 
             />

             <div className={`flex-1 rounded-[24px] border px-4 py-2 flex items-center space-x-2 transition-all ${
                 isDark ? 'bg-slate-800/50 border-slate-700 focus-within:border-indigo-500 focus-within:bg-slate-800' : 'bg-white border-gray-200 focus-within:border-indigo-300'
             }`}>
                <textarea
                  ref={textareaRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      executeSendMessage(inputValue, pendingImage ? [pendingImage] : undefined);
                    }
                  }}
                  placeholder={isRecording ? "Listening..." : "Message..."}
                  className="flex-1 bg-transparent focus:outline-none resize-none max-h-32 py-1.5"
                  rows={1}
                />
                
                {inputValue || pendingImage ? (
                   <button 
                     onClick={() => executeSendMessage(inputValue, pendingImage ? [pendingImage] : undefined)}
                     className="p-1.5 bg-indigo-600 rounded-full text-white hover:scale-105 transition-transform shadow-md"
                   >
                      <Send size={18} />
                   </button>
                ) : (
                   <button 
                     onMouseDown={startRecording}
                     onMouseUp={stopRecording}
                     onTouchStart={startRecording}
                     onTouchEnd={stopRecording}
                     onClick={handleVoiceCommand} // Tap for command, hold for record
                     title="Hold to Record Audio, Tap for Voice Command"
                     className={`p-1.5 rounded-full transition-all ${isRecording || isListening ? 'bg-red-500 text-white animate-pulse scale-110' : 'text-slate-400 hover:text-indigo-500'}`}
                   >
                      {isRecording ? <Mic2 size={20} /> : <Mic size={20} />}
                   </button>
                )}
             </div>
           </div>
        </div>
        
        {/* Blur Privacy Overlay */}
        {isAppBlurred && (
           <div className="absolute inset-0 z-[100] bg-slate-900/50 backdrop-blur-xl flex flex-col items-center justify-center text-white">
              <EyeOff size={48} className="mb-4 opacity-50" />
              <p className="font-bold text-lg">Content Hidden</p>
           </div>
        )}
      </div>
    );
  };

  return (
    <>
      <LockScreen 
         isLocked={isLocked} 
         pin={securityConfig.pin} 
         decoyMode={securityConfig.decoyMode}
         onUnlock={() => setIsLocked(false)}
         theme={currentTheme}
      />
      
      <div className={`h-full w-full overflow-hidden flex flex-col ${accessibilityConfig.largeText ? 'text-lg' : ''}`}>
         {view === 'list' ? renderHome() : renderChat()}
      </div>

      {/* MODALS */}
      <SettingsModal 
        isOpen={activeModal === 'settings'} 
        onClose={() => setActiveModal(null)}
        charProfile={primaryCompanion?.profile || DEFAULT_CHARACTER_PROFILE} // Edit main companion
        setCharProfile={(u) => primaryCompanion && updateProfile(primaryCompanion.id, u as any)}
        userProfile={userProfile}
        setUserProfile={setUserProfile}
        notificationConfig={notifConfig}
        setNotificationConfig={setNotifConfig}
        accessibilityConfig={accessibilityConfig}
        setAccessibilityConfig={setAccessibilityConfig}
        securityConfig={securityConfig}
        setSecurityConfig={setSecurityConfig}
        resetToDefaults={() => {
           if (primaryCompanion) updateProfile(primaryCompanion.id, DEFAULT_CHARACTER_PROFILE);
           setThemeConfig(DEFAULT_THEME_CONFIG);
        }}
        onOpenHelp={() => setActiveModal('help')}
        theme={currentTheme}
      />

      {editingCompanion && (
         <CharacterDetailsModal 
            isOpen={!!editingCompanionId}
            onClose={() => setEditingCompanionId(null)}
            companion={editingCompanion}
            onUpdateProfile={(u) => updateProfile(editingCompanion.id, u)}
            onUpdateRelationship={(u) => updateRelationship(editingCompanion.id, u)}
            onDeleteMemory={(mid) => {
               const newMem = editingCompanion.memory.filter(m => m.id !== mid);
               updateCompanion(editingCompanion.id, { memory: newMem });
            }}
            theme={currentTheme}
         />
      )}

      <CreateCompanionModal 
         isOpen={activeModal === 'create'}
         onClose={() => setActiveModal(null)}
         onCreate={handleCreateCompanion}
         theme={currentTheme}
      />

      <AppearanceModal 
         isOpen={activeModal === 'appearance'}
         onClose={() => setActiveModal(null)}
         config={themeConfig}
         onUpdate={(u) => setThemeConfig(prev => ({...prev, ...u}))}
         theme={currentTheme}
      />

      <ActivitiesModal 
         isOpen={activeModal === 'activities'} 
         onClose={() => setActiveModal(null)}
         onSelectActivity={(prompt) => executeSendMessage(prompt)}
         theme={currentTheme}
      />
      
      <MemoryModal 
         isOpen={activeModal === 'memory'}
         onClose={() => setActiveModal(null)}
         memories={primaryCompanion?.memory || []}
         onDelete={(id) => {
            if(primaryCompanion) {
                const newMem = primaryCompanion.memory.filter(m => m.id !== id);
                updateCompanion(primaryCompanion.id, { memory: newMem });
            }
         }}
         theme={currentTheme}
      />

      <JournalModal 
         isOpen={activeModal === 'journal'}
         onClose={() => setActiveModal(null)}
         entries={journalEntries}
         onSave={handleSaveJournal}
         onInterpretDream={handleInterpretDream}
         theme={currentTheme}
      />

      <GiftModal 
         isOpen={activeModal === 'gift'}
         onClose={() => setActiveModal(null)}
         onSendGift={handleSendGift}
         theme={currentTheme}
      />

      <RoleplayConfigModal 
         isOpen={activeModal === 'roleplay'}
         onClose={() => setActiveModal(null)}
         charProfile={primaryCompanion?.profile || DEFAULT_CHARACTER_PROFILE}
         setCharProfile={(u) => primaryCompanion && updateProfile(primaryCompanion.id, u as any)}
         onStartScenario={(prompt) => executeSendMessage(prompt)}
         theme={currentTheme}
      />
      
      <StatsModal 
         isOpen={activeModal === 'stats'}
         onClose={() => setActiveModal(null)}
         messages={activeChat?.messages || []}
         theme={currentTheme}
      />
      
      <OrganizationModal 
         isOpen={activeModal === 'organization'}
         onClose={() => setActiveModal(null)}
         messages={(Object.values(chats) as ChatSession[]).flatMap(c => c.messages)}
         onJumpToMessage={(mid) => {
            // Find chat with this message
            const chat = (Object.values(chats) as ChatSession[]).find(c => c.messages.some(m => m.id === mid));
            if(chat) {
               setActiveChatId(chat.id);
               setView('chat');
               // Scroll to logic would be here (requires ref forwarding)
            }
         }}
         theme={currentTheme}
      />
      
      <TaggingModal 
         isOpen={activeModal === 'tagging'}
         onClose={() => { setActiveModal(null); setTaggingMessage(null); }}
         message={taggingMessage}
         onSave={updateMessageOrganization}
         theme={currentTheme}
      />
      
      <ExportModal 
         isOpen={activeModal === 'export'}
         onClose={() => { setActiveModal(null); setQuoteMessage(null); }}
         messages={activeChat?.messages || []}
         charProfile={primaryCompanion?.profile || DEFAULT_CHARACTER_PROFILE}
         userProfile={userProfile}
         themeConfig={themeConfig}
         relState={primaryCompanion?.relationship || INITIAL_RELATIONSHIP_STATE}
         quoteMessage={quoteMessage}
         onRestore={(data) => {
             // Logic to restore state from backup
             if(data.chat_messages) {
                 // Legacy format support or full state restore
                 window.location.reload(); 
             }
         }}
         theme={currentTheme}
      />

      <HelpModal 
         isOpen={activeModal === 'help'}
         onClose={() => setActiveModal(null)}
         theme={currentTheme}
      />
      
      {/* Group Creator Modal Overlay */}
      {showGroupCreator && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
             <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowGroupCreator(false)} />
             <div className={`relative w-full max-w-sm ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-gray-200'} rounded-2xl p-6 border shadow-xl`}>
                 <h2 className={`text-lg font-bold mb-4 ${currentTheme.textClass}`}>New Group Chat</h2>
                 <input 
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Group Name"
                    className={`w-full p-3 rounded-xl border mb-4 focus:outline-none focus:border-indigo-500 ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-gray-50 border-gray-200 text-black'}`}
                 />
                 <div className="mb-6 max-h-60 overflow-y-auto space-y-2">
                     <p className="text-xs font-bold uppercase text-slate-500 mb-2">Select Members</p>
                     {companions.map(comp => (
                        <div 
                           key={comp.id}
                           onClick={() => toggleGroupMember(comp.id)}
                           className={`flex items-center space-x-3 p-2 rounded-lg cursor-pointer border ${
                              newGroupMembers.has(comp.id) 
                              ? 'bg-indigo-600/20 border-indigo-500' 
                              : (isDark ? 'border-transparent hover:bg-slate-800' : 'border-transparent hover:bg-gray-100')
                           }`}
                        >
                           <div className={`w-5 h-5 rounded border flex items-center justify-center ${newGroupMembers.has(comp.id) ? 'bg-indigo-500 border-indigo-500' : 'border-slate-500'}`}>
                              {newGroupMembers.has(comp.id) && <Check size={14} className="text-white"/>}
                           </div>
                           <span className={currentTheme.textClass}>{comp.profile.persona}</span>
                        </div>
                     ))}
                 </div>
                 <button 
                    onClick={handleCreateGroup}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-colors"
                 >
                    Create Group
                 </button>
             </div>
         </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] animate-in slide-in-from-top-4 fade-in duration-300">
           <div className={`flex items-center space-x-3 px-4 py-3 rounded-2xl shadow-xl border ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}>
              <div className="text-2xl">{notification.icon || <SparklesIcon className="text-yellow-400" />}</div>
              <div>
                 <div className="font-bold text-sm">{notification.title}</div>
                 <div className="text-xs opacity-80">{notification.msg}</div>
              </div>
           </div>
        </div>
      )}
    </>
  );
};

export default App;