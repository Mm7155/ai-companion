
import React, { useState } from 'react';
import { X, Trash2, Brain, Calendar, User, Heart, Star, Clock, Target, BookOpen } from 'lucide-react';
import { Memory, MemoryCategory, ThemePreset } from '../types';

interface MemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  memories: Memory[];
  onDelete: (id: string) => void;
  theme?: ThemePreset;
}

const CATEGORY_ICONS: Record<MemoryCategory, any> = {
  info: User,
  preference: Star,
  date: Calendar,
  person: User,
  feeling: Heart,
  history: BookOpen,
  goal: Target,
  routine: Clock
};

const CATEGORY_LABELS: Record<MemoryCategory, string> = {
  info: 'Basic Info',
  preference: 'Preferences',
  date: 'Dates',
  person: 'People',
  feeling: 'Feelings',
  history: 'History',
  goal: 'Goals',
  routine: 'Routine'
};

export const MemoryModal: React.FC<MemoryModalProps> = ({ isOpen, onClose, memories, onDelete, theme }) => {
  const [selectedCategory, setSelectedCategory] = useState<MemoryCategory | 'all'>('all');

  if (!isOpen) return null;

  const filteredMemories = selectedCategory === 'all' 
    ? memories 
    : memories.filter(m => m.category === selectedCategory);

  // Group by date for display
  const sortedMemories = [...filteredMemories].sort((a, b) => b.timestamp - a.timestamp);

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const cardBg = isDark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-white border-gray-200 shadow-sm';
  const tabBg = isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-gray-50 border-gray-200';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <Brain size={20} className="text-pink-400"/>
            Memory Bank
            <span className={`text-xs font-normal px-2 py-0.5 rounded-full ${isDark ? 'text-slate-500 bg-slate-800' : 'text-slate-600 bg-gray-200'}`}>
              {memories.length}
            </span>
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Category Filter */}
        <div className={`px-6 py-3 border-b overflow-x-auto no-scrollbar flex space-x-2 ${tabBg}`}>
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              selectedCategory === 'all' 
                ? 'bg-pink-500 text-white' 
                : (isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-white border border-gray-200 text-slate-600 hover:bg-gray-100')
            }`}
          >
            All Memories
          </button>
          {Object.entries(CATEGORY_LABELS).map(([cat, label]) => {
            const hasMemories = memories.some(m => m.category === cat);
            if (!hasMemories) return null;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat as MemoryCategory)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat 
                    ? 'bg-pink-500 text-white' 
                    : (isDark ? 'bg-slate-800 text-slate-400 hover:bg-slate-700' : 'bg-white border border-gray-200 text-slate-600 hover:bg-gray-100')
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Memory List */}
        <div className={`flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'} scrollbar-track-transparent`}>
          {sortedMemories.length === 0 ? (
            <div className={`text-center py-10 ${textSecondary}`}>
              <Brain size={48} className="mx-auto mb-4 opacity-20" />
              <p>No memories stored yet.</p>
              <p className="text-sm opacity-60">I'll remember important things you tell me.</p>
            </div>
          ) : (
            sortedMemories.map(memory => {
              const Icon = CATEGORY_ICONS[memory.category] || Star;
              return (
                <div key={memory.id} className={`group border rounded-xl p-4 transition-colors animate-in fade-in slide-in-from-bottom-2 ${cardBg} hover:border-pink-500/30`}>
                  <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg text-pink-400 ${isDark ? 'bg-slate-800' : 'bg-pink-50'}`}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <p className={`text-sm leading-relaxed ${textPrimary}`}>{memory.content}</p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className={`text-[10px] uppercase font-semibold tracking-wider ${textSecondary}`}>
                            {CATEGORY_LABELS[memory.category]}
                          </span>
                          <span className={`text-[10px] ${textSecondary}`}>•</span>
                          <span className={`text-[10px] ${textSecondary}`}>
                            {new Date(memory.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => onDelete(memory.id)}
                      className="text-slate-400 hover:text-red-400 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
