import React from 'react';
import { X, Check, Palette, Type, Sparkles, Layout } from 'lucide-react';
import { ThemeConfig, ThemePreset } from '../types';
import { THEMES } from '../lib/themes';

const ColorPicker = ({ value, onChange, onReset, theme }: any) => (
  <div className="flex flex-col space-y-2">
    <label className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Accent Color</label>
    <div className="flex items-center space-x-3">
       <input 
          type="color" 
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-10 rounded-full border-2 border-white/20 cursor-pointer overflow-hidden p-0 bg-transparent"
       />
       <span className="text-xs text-slate-400 font-mono">{value}</span>
       <button 
         onClick={onReset}
         className="text-xs text-indigo-400 hover:text-indigo-300 underline"
       >
         Reset
       </button>
    </div>
  </div>
);

interface AppearanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: ThemeConfig;
  onUpdate: (updates: Partial<ThemeConfig>) => void;
  theme?: ThemePreset;
}

export const AppearanceModal: React.FC<AppearanceModalProps> = ({ 
  isOpen, 
  onClose, 
  config, 
  onUpdate,
  theme 
}) => {
  if (!isOpen) return null;

  const currentTheme = THEMES[config.themeId];

  const handleThemeSelect = (theme: ThemePreset) => {
    onUpdate({ 
      themeId: theme.id,
      primaryColor: theme.userBubbleColor // Reset color when changing theme
    });
  };

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-md ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border`}>
        
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <Palette size={20} className="text-indigo-400"/>
            Appearance
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-slate-700">
          
          {/* Themes */}
          <section>
            <h3 className={`text-sm font-semibold ${textPrimary} mb-3 flex items-center gap-2`}>
               <Layout size={16} /> Theme
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.values(THEMES).map(t => (
                <button
                  key={t.id}
                  onClick={() => handleThemeSelect(t)}
                  className={`relative p-3 rounded-xl border transition-all text-left group overflow-hidden ${
                    config.themeId === t.id 
                      ? 'border-indigo-500 ring-1 ring-indigo-500' 
                      : (isDark ? 'border-slate-800 bg-slate-900 hover:bg-slate-800' : 'border-gray-200 bg-white hover:bg-gray-50')
                  }`}
                >
                  <div className={`absolute inset-0 opacity-10 ${t.bgClass}`}></div>
                  <div className="relative z-10 flex items-center justify-between">
                    <span className={`text-sm font-medium ${config.themeId === t.id ? (isDark ? 'text-white' : 'text-black') : 'text-slate-500'}`}>
                      {t.name}
                    </span>
                    {config.themeId === t.id && <Check size={16} className="text-indigo-400" />}
                  </div>
                  {/* Color Preview Dots */}
                  <div className="relative z-10 mt-2 flex gap-1">
                    <div className="w-4 h-4 rounded-full border border-white/10" style={{ background: t.userBubbleColor }}></div>
                    <div className={`w-4 h-4 rounded-full border border-white/10 ${t.bgClass.replace('bg-', 'bg-')}`}></div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Typography */}
          <section>
             <h3 className={`text-sm font-semibold ${textPrimary} mb-3 flex items-center gap-2`}>
                <Type size={16} /> Typography
             </h3>
             <div className="space-y-4">
                <div className="space-y-2">
                   <label className="text-xs text-slate-500 font-semibold uppercase">Font Family</label>
                   <div className={`flex rounded-lg p-1 border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-100 border-gray-200'}`}>
                      {(['sans', 'serif', 'mono', 'handwriting'] as const).map(font => (
                         <button
                            key={font}
                            onClick={() => onUpdate({ fontFamily: font })}
                            className={`flex-1 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                               config.fontFamily === font 
                               ? 'bg-white shadow text-black dark:bg-slate-600 dark:text-white' 
                               : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                            }`}
                         >
                            {font}
                         </button>
                      ))}
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-xs text-slate-500 font-semibold uppercase">Font Size</label>
                   <div className={`flex items-center space-x-2 rounded-lg p-2 border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-gray-100 border-gray-200'}`}>
                      <span className="text-xs text-slate-500">A</span>
                      <input 
                        type="range" 
                        min="0" 
                        max="2" 
                        step="1"
                        value={config.fontSize === 'small' ? 0 : config.fontSize === 'medium' ? 1 : 2}
                        onChange={(e) => {
                           const val = parseInt(e.target.value);
                           const sizes = ['small', 'medium', 'large'] as const;
                           onUpdate({ fontSize: sizes[val] });
                        }}
                        className="flex-1 accent-indigo-500 h-1 bg-slate-300 dark:bg-slate-600 rounded-lg appearance-none cursor-pointer"
                      />
                      <span className="text-lg text-slate-500">A</span>
                   </div>
                </div>
             </div>
          </section>

          {/* Visual Flair */}
          <section>
             <h3 className={`text-sm font-semibold ${textPrimary} mb-3 flex items-center gap-2`}>
                <Sparkles size={16} /> Visual Flair
             </h3>
             
             <div className="space-y-4">
                <ColorPicker 
                  value={config.primaryColor} 
                  onChange={(v: string) => onUpdate({ primaryColor: v })} 
                  onReset={() => onUpdate({ primaryColor: currentTheme.userBubbleColor })}
                  theme={theme}
                />

                <div className="space-y-2">
                   <label className="text-xs text-slate-500 font-semibold uppercase">Bubble Style</label>
                   <div className="grid grid-cols-4 gap-2">
                      {(['round', 'square', 'cloud', 'minimal'] as const).map(style => (
                         <button
                            key={style}
                            onClick={() => onUpdate({ bubbleStyle: style })}
                            className={`py-2 border rounded-lg text-xs transition-all ${
                               config.bubbleStyle === style 
                               ? 'bg-indigo-600/20 border-indigo-500 text-indigo-500' 
                               : (isDark ? 'border-slate-700 text-slate-400 hover:bg-slate-800' : 'border-gray-200 text-slate-500 hover:bg-gray-50')
                            }`}
                         >
                            {style.charAt(0).toUpperCase() + style.slice(1)}
                         </button>
                      ))}
                   </div>
                </div>

                <div className={`flex items-center justify-between p-3 rounded-xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'}`}>
                   <span className={`text-sm ${textPrimary}`}>Gradient Background</span>
                   <button 
                      onClick={() => onUpdate({ useGradient: !config.useGradient })}
                      className={`w-11 h-6 rounded-full transition-colors relative ${
                         config.useGradient ? 'bg-indigo-600' : 'bg-slate-400'
                      }`}
                   >
                      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                         config.useGradient ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                   </button>
                </div>

                <div className={`flex items-center justify-between p-3 rounded-xl border ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-sm'}`}>
                   <span className={`text-sm ${textPrimary}`}>Floating Particles</span>
                   <button 
                      onClick={() => onUpdate({ showParticles: !config.showParticles })}
                      className={`w-11 h-6 rounded-full transition-colors relative ${
                         config.showParticles ? 'bg-indigo-600' : 'bg-slate-400'
                      }`}
                   >
                      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                         config.showParticles ? 'translate-x-5' : 'translate-x-0'
                      }`} />
                   </button>
                </div>
             </div>
          </section>

        </div>
      </div>
    </div>
  );
};