
import { ThemePreset } from '../types';

export const THEMES: Record<string, ThemePreset> = {
  // --- Popular Apps ---
  imessage: {
    id: 'imessage',
    name: 'iMessage Style',
    mode: 'light',
    bgClass: 'bg-white',
    gradientClass: '',
    textClass: 'text-slate-900',
    uiBgClass: 'bg-gray-100/95 backdrop-blur-xl',
    userBubbleColor: '#3b82f6', // iOS Blue
    aiBubbleClass: 'bg-[#e5e5ea] text-black',
    accentClass: 'text-blue-500',
    particleType: 'bubbles',
    headerStyle: 'imessage',
    inputStyle: 'imessage'
  },
  imessage_dark: {
    id: 'imessage_dark',
    name: 'iMessage Dark',
    mode: 'dark',
    bgClass: 'bg-black',
    gradientClass: '',
    textClass: 'text-white',
    uiBgClass: 'bg-[#1c1c1e]/95 backdrop-blur-xl',
    userBubbleColor: '#3b82f6',
    aiBubbleClass: 'bg-[#262626] text-white',
    accentClass: 'text-blue-500',
    particleType: 'bubbles',
    headerStyle: 'imessage',
    inputStyle: 'imessage'
  },
  whatsapp: {
    id: 'whatsapp',
    name: 'WhatsApp Style',
    mode: 'light',
    bgClass: 'bg-[#efeae2]',
    gradientClass: '', 
    textClass: 'text-slate-900',
    uiBgClass: 'bg-[#f0f2f5]',
    userBubbleColor: '#d9fdd3',
    userBubbleClasses: 'bg-[#d9fdd3] text-black shadow-sm rounded-lg',
    aiBubbleClass: 'bg-white text-black shadow-sm rounded-lg',
    accentClass: 'text-[#00a884]',
    particleType: 'sparkles',
    headerStyle: 'whatsapp',
    inputStyle: 'whatsapp'
  },
  whatsapp_dark: {
    id: 'whatsapp_dark',
    name: 'WhatsApp Dark',
    mode: 'dark',
    bgClass: 'bg-[#0b141a]',
    gradientClass: '',
    textClass: 'text-gray-100',
    uiBgClass: 'bg-[#202c33]',
    userBubbleColor: '#005c4b',
    userBubbleClasses: 'bg-[#005c4b] text-white shadow-sm rounded-lg',
    aiBubbleClass: 'bg-[#202c33] text-white shadow-sm rounded-lg',
    accentClass: 'text-[#00a884]',
    particleType: 'sparkles',
    headerStyle: 'whatsapp',
    inputStyle: 'whatsapp'
  },
  telegram: {
    id: 'telegram',
    name: 'Telegram Style',
    mode: 'light',
    bgClass: 'bg-[#85a2b6]', 
    gradientClass: 'bg-gradient-to-br from-[#85a2b6] to-[#6d9eeb]',
    textClass: 'text-slate-900',
    uiBgClass: 'bg-white',
    userBubbleColor: '#effdde',
    userBubbleClasses: 'bg-[#effdde] text-black shadow-sm rounded-xl',
    aiBubbleClass: 'bg-white text-black shadow-sm rounded-xl',
    accentClass: 'text-[#3390ec]',
    particleType: 'bubbles',
    headerStyle: 'default', // Telegram is simpler
    inputStyle: 'default'
  },
  instagram: {
    id: 'instagram',
    name: 'Instagram DM',
    mode: 'dark',
    bgClass: 'bg-black',
    gradientClass: '',
    textClass: 'text-white',
    uiBgClass: 'bg-black',
    userBubbleColor: '#a855f7',
    userBubbleClasses: 'bg-[#3797f0] text-white rounded-[22px]',
    aiBubbleClass: 'bg-[#262626] text-white rounded-[22px]',
    accentClass: 'text-[#3797f0]',
    particleType: 'hearts',
    headerStyle: 'instagram',
    inputStyle: 'instagram'
  },
  messenger: {
    id: 'messenger',
    name: 'Messenger',
    mode: 'light',
    bgClass: 'bg-white',
    gradientClass: '',
    textClass: 'text-slate-900',
    uiBgClass: 'bg-white',
    userBubbleColor: '#0084ff',
    userBubbleClasses: 'bg-[#0084ff] text-white rounded-[20px]',
    aiBubbleClass: 'bg-[#f0f0f0] text-black rounded-[20px]',
    accentClass: 'text-[#0084ff]',
    particleType: 'bubbles',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  discord: {
    id: 'discord',
    name: 'Discord Style',
    mode: 'dark',
    bgClass: 'bg-[#313338]',
    gradientClass: '',
    textClass: 'text-gray-100',
    uiBgClass: 'bg-[#313338] border-b border-[#1e1f22]',
    userBubbleColor: '#5865F2',
    aiBubbleClass: 'hover:bg-[#2b2d31] p-1 -ml-1 rounded', // Discord messages are lines, not bubbles usually, but we keep generic bubble for now
    accentClass: 'text-[#5865F2]',
    particleType: 'stars',
    headerStyle: 'default',
    inputStyle: 'default'
  },

  // --- Original Themes ---
  ocean: {
    id: 'ocean',
    name: 'Ocean Blue',
    mode: 'dark',
    bgClass: 'bg-slate-950',
    gradientClass: 'bg-gradient-to-b from-slate-900 to-slate-950',
    textClass: 'text-slate-100',
    uiBgClass: 'bg-slate-900/80',
    userBubbleColor: '#2563eb', // blue-600
    aiBubbleClass: 'bg-zinc-800 text-zinc-100',
    accentClass: 'text-blue-400',
    particleType: 'bubbles',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  forest: {
    id: 'forest',
    name: 'Forest Green',
    mode: 'dark',
    bgClass: 'bg-green-950',
    gradientClass: 'bg-gradient-to-b from-green-900 to-green-950',
    textClass: 'text-green-50',
    uiBgClass: 'bg-green-900/80',
    userBubbleColor: '#059669', // emerald-600
    aiBubbleClass: 'bg-stone-800 text-stone-100',
    accentClass: 'text-emerald-400',
    particleType: 'sparkles',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset Orange',
    mode: 'dark',
    bgClass: 'bg-orange-950',
    gradientClass: 'bg-gradient-to-br from-red-900 via-orange-900 to-amber-900',
    textClass: 'text-orange-50',
    uiBgClass: 'bg-orange-900/80',
    userBubbleColor: '#ea580c', // orange-600
    aiBubbleClass: 'bg-stone-800 text-stone-100',
    accentClass: 'text-orange-400',
    particleType: 'sparkles',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  lavender: {
    id: 'lavender',
    name: 'Lavender Dream',
    mode: 'dark',
    bgClass: 'bg-violet-950',
    gradientClass: 'bg-gradient-to-b from-purple-900 to-violet-950',
    textClass: 'text-purple-50',
    uiBgClass: 'bg-violet-900/80',
    userBubbleColor: '#7c3aed', // violet-600
    aiBubbleClass: 'bg-slate-800 text-slate-100',
    accentClass: 'text-violet-400',
    particleType: 'hearts',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  cherry: {
    id: 'cherry',
    name: 'Cherry Blossom',
    mode: 'dark',
    bgClass: 'bg-rose-950',
    gradientClass: 'bg-gradient-to-b from-pink-900 to-rose-950',
    textClass: 'text-pink-50',
    uiBgClass: 'bg-rose-900/80',
    userBubbleColor: '#db2777', // pink-600
    aiBubbleClass: 'bg-stone-800 text-stone-100',
    accentClass: 'text-pink-400',
    particleType: 'hearts',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  cyberpunk: {
    id: 'cyberpunk',
    name: 'Neon Cyberpunk',
    mode: 'dark',
    bgClass: 'bg-black',
    gradientClass: 'bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-fuchsia-900/40 via-black to-black',
    textClass: 'text-fuchsia-50',
    uiBgClass: 'bg-black/90',
    userBubbleColor: '#c026d3', // fuchsia-600
    aiBubbleClass: 'bg-zinc-900 text-zinc-100 border border-fuchsia-500/20',
    accentClass: 'text-fuchsia-400',
    particleType: 'stars',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  coffee: {
    id: 'coffee',
    name: 'Coffee Brown',
    mode: 'dark',
    bgClass: 'bg-[#281810]', // Custom dark brown
    gradientClass: 'bg-gradient-to-b from-[#3E2723] to-[#281810]',
    textClass: 'text-amber-50',
    uiBgClass: 'bg-[#3E2723]/90',
    userBubbleColor: '#8D6E63', // brown-400
    aiBubbleClass: 'bg-[#1a100a] text-[#d7ccc8]',
    accentClass: 'text-amber-400',
    particleType: 'bubbles',
    headerStyle: 'default',
    inputStyle: 'default'
  },
  snow: {
    id: 'snow',
    name: 'Snow White',
    mode: 'light',
    bgClass: 'bg-slate-50',
    gradientClass: 'bg-gradient-to-b from-white to-slate-100',
    textClass: 'text-slate-900',
    uiBgClass: 'bg-white/80',
    userBubbleColor: '#3b82f6', // blue-500
    aiBubbleClass: 'bg-slate-200 text-slate-800',
    accentClass: 'text-blue-500',
    particleType: 'snow',
    headerStyle: 'default',
    inputStyle: 'default'
  }
};

export const DEFAULT_THEME_CONFIG = {
  themeId: 'ocean',
  primaryColor: THEMES['ocean'].userBubbleColor,
  fontFamily: 'sans' as const,
  fontSize: 'medium' as const,
  bubbleStyle: 'round' as const,
  useGradient: true,
  showParticles: false
};