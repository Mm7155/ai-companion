
import { RelationshipLevel, Achievement, RelationshipState, RelationshipStats } from '../types';

export const RELATIONSHIP_LEVELS: RelationshipLevel[] = [
  { level: 1, name: "Strangers", minXP: 0, icon: "👋" },
  { level: 2, name: "Acquaintances", minXP: 100, icon: "🤝" },
  { level: 3, name: "Friends", minXP: 300, icon: "😊" },
  { level: 4, name: "Close Friends", minXP: 600, icon: "💛" },
  { level: 5, name: "Best Friends", minXP: 1000, icon: "💕" },
  { level: 6, name: "Special Bond", minXP: 1500, icon: "💖" },
  { level: 7, name: "Soulmates", minXP: 2500, icon: "💝" },
];

export const XP_VALUES = {
  MESSAGE: 2,
  LONG_CONVO_BONUS: 5, 
  DAILY_CHECKIN: 15,
  STREAK_7_DAY: 50,
  SHARE_FEELING: 10,
  PLAY_GAME: 20,
  IMAGE_SHARE: 5,
  VOICE_NOTE: 5,
};

export const ACHIEVEMENTS: Achievement[] = [
  { 
    id: 'first_chat', 
    title: 'First Chat', 
    description: 'Started your journey together', 
    icon: '🏅',
    condition: (stats) => stats.messagesSent >= 1 
  },
  { 
    id: 'chatterbox', 
    title: 'Chatterbox', 
    description: 'Sent 100 messages', 
    icon: '💬',
    condition: (stats) => stats.messagesSent >= 100 
  },
  { 
    id: 'streak_7', 
    title: 'Week Strong', 
    description: 'Chatted every day for a week', 
    icon: '🔥',
    condition: (stats) => stats.streakDays >= 7 
  },
  { 
    id: 'photographer', 
    title: 'Photographer', 
    description: 'Shared 10 images', 
    icon: '📸',
    condition: (stats) => stats.imagesShared >= 10 
  },
  { 
    id: 'voice_star', 
    title: 'Voice Star', 
    description: 'Sent 10 voice messages', 
    icon: '🎤',
    condition: (stats) => stats.voiceNotesSent >= 10 
  },
  { 
    id: 'gamer', 
    title: 'Gamer', 
    description: 'Played 5 games', 
    icon: '🎮',
    condition: (stats) => stats.gamesPlayed >= 5 
  },
  { 
    id: 'heartfelt', 
    title: 'Heartfelt', 
    description: 'Said "I love you"', 
    icon: '💕',
    condition: (stats) => stats.loveYous > 0 
  },
  { 
    id: 'loyal', 
    title: 'Loyal Companion', 
    description: '30 day streak', 
    icon: '📅',
    condition: (stats) => stats.streakDays >= 30 
  },
  { 
    id: 'storyteller', 
    title: 'Storyteller', 
    description: 'Sent 500 messages', 
    icon: '📚',
    condition: (stats) => stats.messagesSent >= 500 
  },
  {
    id: 'diamond',
    title: 'Diamond Bond',
    description: 'Reached max level',
    icon: '💎',
    condition: (_, state) => state.level >= 7
  }
];

export const INITIAL_RELATIONSHIP_STATE: RelationshipState = {
  xp: 0,
  level: 1,
  status: 'Acquaintance',
  achievements: [],
  stats: {
    messagesSent: 0,
    imagesShared: 0,
    voiceNotesSent: 0,
    gamesPlayed: 0,
    streakDays: 0,
    lastInteractionDate: '',
    totalDaysExisted: 0,
    loveYous: 0,
    giftsSent: 0
  }
};

export function getLevelInfo(xp: number) {
  const level = [...RELATIONSHIP_LEVELS].reverse().find(l => xp >= l.minXP) || RELATIONSHIP_LEVELS[0];
  const nextLevel = RELATIONSHIP_LEVELS.find(l => l.level === level.level + 1);
  
  return {
    current: level,
    next: nextLevel,
    progress: nextLevel ? ((xp - level.minXP) / (nextLevel.minXP - level.minXP)) * 100 : 100
  };
}

export function checkStreak(lastDateStr: string): 'same_day' | 'increment' | 'reset' {
  if (!lastDateStr) return 'increment'; 
  
  const lastDate = new Date(lastDateStr);
  const today = new Date();
  
  // Normalize to local midnight for accurate day difference
  lastDate.setHours(0,0,0,0);
  today.setHours(0,0,0,0);
  
  const diffTime = Math.abs(today.getTime() - lastDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

  if (diffDays === 0) return 'same_day';
  if (diffDays === 1) return 'increment';
  return 'reset';
}