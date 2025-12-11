import React, { useState } from 'react';
import { X, Gamepad2, Sparkles, MessageCircle, Clapperboard, Heart } from 'lucide-react';
import { ACTIVITIES } from '../lib/constants';
import { ThemePreset } from '../types';

const TabButton = ({ id, label, icon: Icon, activeTab, onClick, isDark }: any) => (
  <button
    onClick={() => onClick(id)}
    className={`flex-1 py-3 flex items-center justify-center space-x-1 sm:space-x-2 border-b-2 transition-colors text-xs sm:text-sm ${
      activeTab === id 
        ? 'border-indigo-500 text-indigo-500 font-medium' 
        : `border-transparent ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`
    }`}
  >
    <Icon size={16} />
    <span>{label}</span>
  </button>
);

interface ActivitiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectActivity: (prompt: string) => void;
  theme?: ThemePreset;
}

export const ActivitiesModal: React.FC<ActivitiesModalProps> = ({ isOpen, onClose, onSelectActivity, theme }) => {
  const [activeTab, setActiveTab] = useState<'game' | 'fun' | 'deep' | 'roleplay' | 'special'>('game');

  if (!isOpen) return null;

  const filteredActivities = ACTIVITIES.filter(a => a.category === activeTab);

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
            <Gamepad2 size={20} className="text-emerald-400"/>
            Games & Activities
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b overflow-x-auto no-scrollbar ${tabBg}`}>
          <TabButton id="game" label="Games" icon={Gamepad2} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
          <TabButton id="fun" label="Fun" icon={Sparkles} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
          <TabButton id="deep" label="Deep" icon={MessageCircle} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
          <TabButton id="roleplay" label="Roleplay" icon={Clapperboard} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
          <TabButton id="special" label="Special" icon={Heart} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
        </div>

        {/* Grid Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'}`}>
          <div className="grid grid-cols-2 gap-3">
            {filteredActivities.map((activity) => (
              <button
                key={activity.id}
                onClick={() => {
                  onSelectActivity(activity.prompt);
                  onClose();
                }}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all group active:scale-95 ${
                    isDark 
                    ? 'bg-slate-800/50 hover:bg-slate-700 border-slate-700/50 hover:border-indigo-500/50' 
                    : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="text-3xl mb-2 transition-transform group-hover:scale-110 group-hover:-rotate-3">
                  {activity.emoji}
                </div>
                <span className={`text-sm font-medium text-center ${textPrimary}`}>
                  {activity.label}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-8 p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
             <div className="flex items-start space-x-3">
                <Sparkles size={18} className="text-indigo-400 shrink-0 mt-0.5" />
                <p className={`text-xs leading-relaxed ${isDark ? 'text-indigo-200/80' : 'text-indigo-800'}`}>
                   Activities help you bond! Playing games increases relationship XP faster. 
                   Special features like "Comfort Me" change the app environment to match your mood.
                </p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};