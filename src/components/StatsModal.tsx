
import React, { useMemo } from 'react';
import { X, BarChart2, Clock, Calendar, MessageSquare, Heart, Smile, HelpCircle, Hash } from 'lucide-react';
import { Message, ThemePreset } from '../types';
import { calculateAnalytics } from '../lib/analytics';

interface StatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  theme?: ThemePreset;
}

export const StatsModal: React.FC<StatsModalProps> = ({ isOpen, onClose, messages, theme }) => {
  const stats = useMemo(() => calculateAnalytics(messages), [messages]);

  if (!isOpen) return null;

  const maxActivity = Math.max(...stats.activityByHour);

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const cardBg = isDark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-white border-gray-200 shadow-sm';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-2xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <BarChart2 size={20} className="text-blue-400"/>
            Analytics Dashboard
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'} space-y-8`}>
          
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
             <div className={`p-4 rounded-2xl border ${cardBg}`}>
                <div className="flex items-center space-x-2 text-slate-400 mb-2">
                   <MessageSquare size={14} /> <span className="text-xs uppercase font-bold">Total Msgs</span>
                </div>
                <div className={`text-2xl font-bold ${textPrimary}`}>{stats.totalMessages}</div>
             </div>
             <div className={`p-4 rounded-2xl border ${cardBg}`}>
                <div className="flex items-center space-x-2 text-slate-400 mb-2">
                   <Hash size={14} /> <span className="text-xs uppercase font-bold">Words</span>
                </div>
                <div className="text-2xl font-bold text-blue-400">{stats.totalWords.toLocaleString()}</div>
             </div>
             <div className={`p-4 rounded-2xl border ${cardBg}`}>
                <div className="flex items-center space-x-2 text-slate-400 mb-2">
                   <Heart size={14} /> <span className="text-xs uppercase font-bold">Love Yous</span>
                </div>
                <div className="text-2xl font-bold text-pink-400">{stats.loveCount}</div>
             </div>
             <div className={`p-4 rounded-2xl border ${cardBg}`}>
                <div className="flex items-center space-x-2 text-slate-400 mb-2">
                   <Smile size={14} /> <span className="text-xs uppercase font-bold">Laughs</span>
                </div>
                <div className="text-2xl font-bold text-yellow-400">{stats.laughsCount}</div>
             </div>
          </div>

          {/* Activity Charts */}
          <div className={`p-6 rounded-2xl border ${cardBg}`}>
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                <Clock size={16} /> Activity by Hour
             </h3>
             <div className="flex items-end justify-between h-32 space-x-1">
                {stats.activityByHour.map((count, i) => (
                   <div key={i} className="flex-1 flex flex-col items-center group relative">
                      <div 
                        style={{ height: `${maxActivity ? (count / maxActivity) * 100 : 0}%` }} 
                        className={`w-full min-w-[4px] rounded-t-sm transition-all duration-500 ${
                           i === stats.mostActiveHour ? 'bg-blue-500' : (isDark ? 'bg-slate-700 hover:bg-slate-600' : 'bg-slate-300 hover:bg-slate-400')
                        }`}
                      />
                      {/* Tooltip */}
                      <div className={`absolute bottom-full mb-2 ${isDark ? 'bg-slate-900 text-slate-200 border-slate-700' : 'bg-white text-slate-800 border-gray-200'} text-xs px-2 py-1 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 border`}>
                         {i}:00 - {count} msgs
                      </div>
                   </div>
                ))}
             </div>
             <div className="flex justify-between mt-2 text-[10px] text-slate-500 font-mono">
                <span>12AM</span>
                <span>6AM</span>
                <span>12PM</span>
                <span>6PM</span>
                <span>11PM</span>
             </div>
          </div>

          {/* Word Cloud */}
          <div className={`p-6 rounded-2xl border ${cardBg}`}>
             <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
                <Hash size={16} /> Word Cloud
             </h3>
             <div className="flex flex-wrap gap-2 justify-center">
                {stats.wordCloud.map((word, i) => {
                   const sizeClass = i < 5 ? 'text-2xl font-bold' : i < 15 ? 'text-lg font-medium' : 'text-xs opacity-70';
                   const colorClass = i < 5 ? 'text-blue-400' : i < 15 ? 'text-indigo-400' : (isDark ? 'text-slate-400' : 'text-slate-500');
                   return (
                      <span key={word.text} className={`${sizeClass} ${colorClass} px-2 py-1 hover:scale-110 transition-transform cursor-default`}>
                         {word.text}
                      </span>
                   );
                })}
             </div>
          </div>

          {/* Conversation Style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div className={`p-4 rounded-2xl border ${cardBg}`}>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Conversation Balance</h3>
                <div className="relative h-4 bg-slate-700 rounded-full overflow-hidden flex">
                   <div style={{ width: `${(stats.userMessages / stats.totalMessages) * 100}%` }} className="bg-blue-500 h-full"></div>
                   <div style={{ width: `${(stats.aiMessages / stats.totalMessages) * 100}%` }} className="bg-purple-500 h-full"></div>
                </div>
                <div className="flex justify-between mt-2 text-xs font-medium">
                   <span className="text-blue-400">You ({stats.userMessages})</span>
                   <span className="text-purple-400">Companion ({stats.aiMessages})</span>
                </div>
             </div>

             <div className={`p-4 rounded-2xl border ${cardBg}`}>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Topics</h3>
                <div className="flex flex-wrap gap-2">
                   {stats.topTopics.map(topic => (
                      <span key={topic} className={`px-2 py-1 rounded text-xs ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-100 text-slate-600'}`}>#{topic}</span>
                   ))}
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};
