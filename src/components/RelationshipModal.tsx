
import React from 'react';
import { X, Heart, Trophy, Zap, Activity } from 'lucide-react';
import { RelationshipState } from '../types';
import { RELATIONSHIP_LEVELS, ACHIEVEMENTS, getLevelInfo } from '../lib/relationship';

interface RelationshipModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: RelationshipState;
}

export const RelationshipModal: React.FC<RelationshipModalProps> = ({ isOpen, onClose, state }) => {
  if (!isOpen) return null;

  const { current, next, progress } = getLevelInfo(state.xp);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl bg-slate-900 sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-slate-800">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/95 backdrop-blur z-10">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Heart size={20} className="text-pink-500 fill-pink-500"/>
            Relationship Status
          </h2>
          <button onClick={onClose} className="p-2 -mr-2 text-slate-400 hover:text-white rounded-full">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-700">
          
          {/* Main Level Card */}
          <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/20 rounded-2xl p-6 text-center mb-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
            
            <div className="text-5xl mb-3 animate-bounce">{current.icon}</div>
            <h3 className="text-2xl font-bold text-white mb-1">{current.name}</h3>
            <p className="text-indigo-200 text-sm mb-4">Level {current.level}</p>

            {/* Progress Bar */}
            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between text-xs font-semibold text-indigo-200 uppercase tracking-wider">
                <span>{state.xp} XP</span>
                <span>{next ? `${next.minXP} XP` : 'MAX'}</span>
              </div>
              <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-slate-800 border border-slate-700">
                <div style={{ width: `${progress}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-500"></div>
              </div>
              {next && <p className="text-xs text-indigo-300">{(next.minXP - state.xp).toLocaleString()} XP until {next.name}</p>}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50 flex flex-col items-center">
               <div className="bg-orange-500/10 p-2 rounded-full mb-2">
                  <Zap size={20} className="text-orange-500" />
               </div>
               <div className="text-2xl font-bold text-white">{state.stats.streakDays}</div>
               <div className="text-xs text-slate-400 uppercase tracking-wider">Day Streak</div>
            </div>
            <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50 flex flex-col items-center">
               <div className="bg-blue-500/10 p-2 rounded-full mb-2">
                  <Activity size={20} className="text-blue-500" />
               </div>
               <div className="text-2xl font-bold text-white">{state.stats.messagesSent}</div>
               <div className="text-xs text-slate-400 uppercase tracking-wider">Messages</div>
            </div>
          </div>

          {/* Achievements */}
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
               <Trophy size={16} /> Achievements ({state.achievements.length}/{ACHIEVEMENTS.length})
            </h3>
            <div className="space-y-3">
              {ACHIEVEMENTS.map(achievement => {
                const isUnlocked = state.achievements.includes(achievement.id);
                return (
                  <div 
                    key={achievement.id}
                    className={`flex items-center p-3 rounded-xl border transition-all ${
                      isUnlocked 
                        ? 'bg-slate-800 border-indigo-500/30' 
                        : 'bg-slate-900 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl mr-4 shrink-0 ${
                       isUnlocked ? 'bg-indigo-500/10 grayscale-0' : 'bg-slate-800 grayscale'
                    }`}>
                      {achievement.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className={`text-sm font-bold ${isUnlocked ? 'text-white' : 'text-slate-500'}`}>
                        {achievement.title}
                      </h4>
                      <p className="text-xs text-slate-400">{achievement.description}</p>
                    </div>
                    {isUnlocked && <Trophy size={16} className="text-yellow-500" />}
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
