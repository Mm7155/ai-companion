
import { Message } from '../types';

export interface ChatAnalytics {
  totalMessages: number;
  totalWords: number;
  userMessages: number;
  aiMessages: number;
  avgUserLength: number;
  avgAiLength: number;
  mostActiveHour: number;
  mostActiveDay: string;
  activityByHour: number[]; // 0-23
  activityByDay: number[]; // 0-6 (Sun-Sat)
  wordCloud: { text: string; value: number }[];
  topTopics: string[];
  laughsCount: number;
  loveCount: number;
  questionCount: number;
}

const STOP_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
  'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there',
  'their', 'what', 'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time', 'no',
  'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other', 'than', 'then',
  'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well',
  'way', 'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was', 'were', 'been', 'has', 'had'
]);

export function calculateAnalytics(messages: Message[]): ChatAnalytics {
  const analytics: ChatAnalytics = {
    totalMessages: messages.length,
    totalWords: 0,
    userMessages: 0,
    aiMessages: 0,
    avgUserLength: 0,
    avgAiLength: 0,
    mostActiveHour: 0,
    mostActiveDay: '',
    activityByHour: new Array(24).fill(0),
    activityByDay: new Array(7).fill(0),
    wordCloud: [],
    topTopics: [],
    laughsCount: 0,
    loveCount: 0,
    questionCount: 0
  };

  const wordCounts: Record<string, number> = {};
  let userWordCount = 0;
  let aiWordCount = 0;

  messages.forEach(msg => {
    const date = new Date(msg.timestamp);
    const hour = date.getHours();
    const day = date.getDay();
    const text = msg.content?.toLowerCase() || '';
    const words = text.split(/\s+/).filter(w => w.length > 2); // basic tokenization

    // Time stats
    analytics.activityByHour[hour]++;
    analytics.activityByDay[day]++;

    // Content stats
    if (msg.role === 'user') {
      analytics.userMessages++;
      userWordCount += words.length;
    } else {
      analytics.aiMessages++;
      aiWordCount += words.length;
    }

    analytics.totalWords += words.length;

    // Interaction counters
    if (text.includes('haha') || text.includes('lol') || text.includes('😂')) analytics.laughsCount++;
    if (text.includes('love you') || text.includes('❤️')) analytics.loveCount++;
    if (text.includes('?')) analytics.questionCount++;

    // Word Cloud
    words.forEach(word => {
      const cleanWord = word.replace(/[^a-z0-9]/g, '');
      if (cleanWord && !STOP_WORDS.has(cleanWord)) {
        wordCounts[cleanWord] = (wordCounts[cleanWord] || 0) + 1;
      }
    });
  });

  // Averages
  if (analytics.userMessages > 0) analytics.avgUserLength = Math.round(userWordCount / analytics.userMessages);
  if (analytics.aiMessages > 0) analytics.avgAiLength = Math.round(aiWordCount / analytics.aiMessages);

  // Peak times
  const maxHour = Math.max(...analytics.activityByHour);
  analytics.mostActiveHour = analytics.activityByHour.indexOf(maxHour);

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const maxDay = Math.max(...analytics.activityByDay);
  analytics.mostActiveDay = days[analytics.activityByDay.indexOf(maxDay)];

  // Top Words
  analytics.wordCloud = Object.entries(wordCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 30)
    .map(([text, value]) => ({ text, value }));

  // Simple Topic Extraction (based on top words length > 4)
  analytics.topTopics = analytics.wordCloud
    .filter(w => w.text.length > 4)
    .slice(0, 5)
    .map(w => w.text);

  return analytics;
}