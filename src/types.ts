
export type Role = 'user' | 'assistant' | 'system';

// Phase 23: Search Grounding
export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface Message {
  id: string;
  role: Role;
  senderId?: string; // For group chats: which companion sent this?
  content: string;
  timestamp: number;
  audio?: string; // Base64 data URL
  mimeType?: string;
  images?: string[]; // Array of Base64 Data URLs
  reactions?: Record<string, number>; // Emoji -> Count
  isPinned?: boolean;
  isFavorite?: boolean;
  replyToId?: string;
  isEdited?: boolean;
  isSecret?: boolean; // Phase 14: Secret chats
  isTransient?: boolean; // Phase 14: Incognito (not saved)
  isError?: boolean; // For error handling/regeneration
  
  // Phase 18: Organization
  folder?: string;
  tags?: string[];

  // Phase 23: Search Grounding
  groundingChunks?: GroundingChunk[];
}

export type ChatFolder = 'all' | 'favorites' | 'romantic' | 'deep' | 'fun' | 'support' | 'archive';

export const CHAT_FOLDERS: { id: ChatFolder; label: string; icon: string }[] = [
  { id: 'all', label: 'All Chats', icon: '💬' },
  { id: 'favorites', label: 'Favorites', icon: '⭐' },
  { id: 'romantic', label: 'Romantic', icon: '💕' },
  { id: 'deep', label: 'Deep Talks', icon: '🧠' },
  { id: 'fun', label: 'Fun & Games', icon: '🎮' },
  { id: 'support', label: 'Support', icon: '🤗' },
  { id: 'archive', label: 'Archive', icon: '📦' },
];

// Phase 20: Gifts
export interface Gift {
  id: string;
  name: string;
  icon: string; // Emoji
  description: string;
  xp: number;
  particleEffect: 'hearts' | 'confetti' | 'sparkles';
}

// Phase 14: Security
export interface SecurityConfig {
  isEnabled: boolean;
  pin: string; // 4 digits
  autoLockMinutes: number; // 0 = disabled
  decoyMode: boolean; // Calculator interface
  incognito: boolean; // Don't save history
  blurPreview: boolean; // Blur content in app switcher (simulated)
  panicButton: boolean; // Show panic button
}

// Phase 12: Avatar System
export interface AvatarConfig {
  type: 'image' | 'emoji' | 'initial';
  imageUrl?: string;
  emoji?: string;
  useDynamicMood: boolean; // If true, emoji changes based on mood
}

// Phase 22: Advanced Roleplay
export type RoleplayMode = 'chat' | 'actor' | 'narrator' | 'texting' | 'letter';

export interface RoleplayConfig {
  isActive: boolean;
  scene: string; // ID of the scene
  mode: RoleplayMode;
  scenario?: string; // Current active scenario name
}

// MULTI-COMPANION ARCHITECTURE
export interface Companion {
  id: string;
  profile: CharacterProfile;
  relationship: RelationshipState;
  memory: Memory[];
  journal: JournalEntry[];
  reminders: Reminder[];
}

export interface ChatSession {
  id: string;
  type: 'direct' | 'group';
  name?: string; // For group chats
  avatar?: string; // For group chats
  participantIds: string[]; // IDs of Companions involved
  messages: Message[];
  lastMessageTimestamp: number;
  isPinned?: boolean;
}

// Phase 5: Expanded Character Profile
export interface CharacterProfile {
  persona: string;
  gender?: string; // New field
  mood: string;
  context: string;
  style: string;
  boundaries: string;
  dynamicState: string;
  
  avatar: AvatarConfig; // New field
  roleplay: RoleplayConfig; // Phase 22

  // New Personality Fields
  age?: 'Teen' | 'Young Adult' | 'Adult' | 'Mature';
  // Allow multiple values (comma separated) for richer personalities
  voiceStyle?: string; 
  humorLevel?: number; // 0-100
  flirtLevel?: number; // 0-100
  intelligence?: 'Simple' | 'Average' | 'Smart' | 'Genius';
  emojiUsage?: 'Never' | 'Sometimes' | 'Often' | 'Always';
  msgLength?: 'Short' | 'Medium' | 'Long' | 'Varies';
  traits?: string; // New: Comma separated list of quirks/traits
  
  // Backstory
  hometown?: string;
  occupation?: string;
  hobbies?: string;
  favorites?: {
    food?: string;
    music?: string;
    books?: string;
    movies?: string;
  };
  dream?: string;
  fear?: string;
  secret?: string;
  
  // Phase 21: Behavior
  responseSpeed?: number; // 0 (Instant) to 100 (Slow)
  affectionLevel?: number; // 0-100
  humorStyle?: string; 
}

export interface UserProfile {
  persona: string;
  mood: string;
  context: string;
  style: string;
  boundaries: string;
  dynamicState: string;
}

// Phase 6: Memory System
export type MemoryCategory = 'info' | 'preference' | 'date' | 'person' | 'feeling' | 'history' | 'goal' | 'routine';

export interface Memory {
  id: string;
  category: MemoryCategory;
  content: string;
  timestamp: number;
  audio?: string; // Base64 data URL
  mimeType?: string;
}

// Phase 4: Visual Settings
export type BubbleStyle = 'round' | 'square' | 'cloud' | 'minimal';
export type FontFamily = 'sans' | 'serif' | 'mono' | 'handwriting';
export type FontSize = 'small' | 'medium' | 'large';

export interface ThemePreset {
  id: string;
  name: string;
  mode: 'dark' | 'light';
  bgClass: string; // Tailwind class for app background
  gradientClass: string; // Gradient overlay
  textClass: string; // Main text color
  uiBgClass: string; // Header/Footer background
  userBubbleColor: string; // Default hex for user (fallback)
  userBubbleClasses?: string; // Optional tailwind classes for user bubble (gradients)
  aiBubbleClass: string; // Tailwind class for AI bubble
  accentClass: string; // For icons/highlights
  particleType: 'hearts' | 'stars' | 'sparkles' | 'snow' | 'bubbles' | 'confetti' | 'rain';
  
  // UI Specifics for realistic cloning
  headerStyle?: 'default' | 'instagram' | 'imessage' | 'whatsapp';
  inputStyle?: 'default' | 'instagram' | 'imessage' | 'whatsapp';
}

export interface ThemeConfig {
  themeId: string;
  primaryColor: string; // User bubble color (hex) override
  fontFamily: FontFamily;
  fontSize: FontSize;
  bubbleStyle: BubbleStyle;
  useGradient: boolean;
  showParticles: boolean;
}

// Phase 8: Relationship System
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // Emoji
  condition: (stats: RelationshipStats, state: RelationshipState) => boolean;
}

export interface RelationshipStats {
  messagesSent: number;
  imagesShared: number;
  voiceNotesSent: number;
  gamesPlayed: number;
  streakDays: number;
  lastInteractionDate: string; // ISO Date string (YYYY-MM-DD)
  totalDaysExisted: number;
  loveYous: number;
  giftsSent: number; // New field
}

export interface RelationshipState {
  xp: number;
  level: number;
  status?: string; // E.g. "Friend", "Partner", "Wife" - User defined or evolved
  achievements: string[]; // IDs of unlocked achievements
  stats: RelationshipStats;
}

export interface RelationshipLevel {
  level: number;
  name: string;
  minXP: number;
  icon: string;
}

// Phase 10: Journal & Tracking
export type MoodType = 'Great' | 'Good' | 'Okay' | 'Sad' | 'Anxious' | 'Frustrated';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
  mood: MoodType;
  habits: string[]; // IDs of completed habits
  promptQuestion: string;
  reflection: string;
  dream: string;
  dreamInterpretation?: string;
}

export const HABITS_LIST = [
  { id: 'water', label: 'Drank Water', icon: '💧' },
  { id: 'exercise', label: 'Exercised', icon: '💪' },
  { id: 'read', label: 'Read', icon: '📚' },
  { id: 'social', label: 'Socialized', icon: '🗣️' },
  { id: 'sleep', label: 'Good Sleep', icon: '😴' },
  { id: 'meditate', label: 'Meditated', icon: '🧘' }
];

export const MOODS_LIST: { label: MoodType, emoji: string, color: string }[] = [
  { label: 'Great', emoji: '😄', color: 'bg-green-500' },
  { label: 'Good', emoji: '😊', color: 'bg-emerald-400' },
  { label: 'Okay', emoji: '😐', color: 'bg-slate-400' },
  { label: 'Sad', emoji: '😔', color: 'bg-blue-400' },
  { label: 'Anxious', emoji: '😰', color: 'bg-purple-400' },
  { label: 'Frustrated', emoji: '😡', color: 'bg-red-500' },
];

export const JOURNAL_PROMPTS = [
  "What made you smile today?",
  "What are you grateful for right now?",
  "What's on your mind today?",
  "What's your main goal for tomorrow?",
  "Describe your day in 3 words.",
  "What was the highlight of your day?",
  "Did you learn something new today?",
  "How did you take care of yourself today?"
];

// Phase 11: Notifications & Proactive
export interface Reminder {
  id: string;
  content: string;
  dueTime: number; // timestamp
  isCompleted: boolean;
}

export interface NotificationConfig {
  proactiveMessages: boolean;
  morningGreeting: boolean;
  eveningCheckin: boolean;
  reminders: boolean;
  inactivityThreshold: number; // Hours before check-in (e.g., 24)
}

// Phase 16: Language & Accessibility
export type Language = 'en' | 'es' | 'fr' | 'de' | 'it' | 'pt' | 'ja' | 'ko' | 'zh' | 'ru' | 'hi' | 'ar';

export interface AccessibilityConfig {
  language: Language;
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  screenReaderEnabled: boolean; // Just a flag for now, web handles most
}