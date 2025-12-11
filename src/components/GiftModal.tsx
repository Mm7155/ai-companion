
import React from 'react';
import { X, Gift as GiftIcon, Sparkles, Heart } from 'lucide-react';
import { Gift, ThemePreset } from '../types';
import { GIFTS_LIST } from '../lib/constants';

interface GiftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendGift: (gift: Gift) => void;
  theme?: ThemePreset;
}

export const GiftModal: React.FC<GiftModalProps> = ({ isOpen, onClose, onSendGift, theme }) => {
  if (!isOpen) return null;

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border animate-in zoom-in duration-200`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <GiftIcon size={20} className="text-pink-400"/>
            Gift Shop
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Info Banner */}
        <div className={`p-4 text-center border-b ${isDark ? 'bg-slate-800/50 border-slate-800/50' : 'bg-gray-100 border-gray-200'}`}>
           <p className={`text-sm ${textSecondary}`}>Send a gift to boost your relationship XP!</p>
        </div>

        {/* Gift Grid */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'}`}>
           <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {GIFTS_LIST.map((gift) => (
                 <button
                    key={gift.id}
                    onClick={() => {
                       onSendGift(gift);
                       onClose();
                    }}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all group active:scale-95 relative overflow-hidden ${
                        isDark 
                        ? 'bg-slate-800/50 hover:bg-slate-700 border-slate-700/50 hover:border-pink-500/50' 
                        : 'bg-white hover:bg-gray-50 border-gray-200 hover:border-pink-300'
                    }`}
                 >
                    <div className="absolute top-2 right-2 text-[10px] font-bold text-pink-400 bg-pink-500/10 px-1.5 py-0.5 rounded-full">
                       +{gift.xp} XP
                    </div>
                    
                    <div className="text-4xl mb-3 transition-transform group-hover:scale-110 group-hover:-rotate-3 drop-shadow-lg">
                       {gift.icon}
                    </div>
                    
                    <span className={`text-sm font-bold text-center mb-1 ${textPrimary}`}>
                       {gift.name}
                    </span>
                    
                    <span className={`text-[10px] text-center line-clamp-2 ${textSecondary}`}>
                       {gift.description}
                    </span>
                 </button>
              ))}
           </div>
        </div>

        <div className={`p-4 border-t backdrop-blur z-10 flex justify-between items-center text-xs ${headerBg} ${textSecondary}`}>
           <span className="flex items-center gap-1"><Heart size={12} className="text-pink-500" /> Gifts increase affection</span>
           <span className="flex items-center gap-1"><Sparkles size={12} className="text-yellow-500" /> Unlock reactions</span>
        </div>
      </div>
    </div>
  );
};
