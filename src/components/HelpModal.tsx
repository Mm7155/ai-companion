import React, { useState } from 'react';
import { X, HelpCircle, Mic, Shield, Heart, Clapperboard, Gift, Zap, Book, Command } from 'lucide-react';
import { ThemePreset } from '../types';

const TabButton = ({ id, label, icon: Icon, activeTab, onClick, isDark }: any) => (
  <button
    onClick={() => onClick(id)}
    className={`flex-1 py-3 flex items-center justify-center space-x-2 border-b-2 transition-colors text-sm font-medium ${
      activeTab === id 
        ? 'border-indigo-500 text-indigo-400' 
        : `border-transparent ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`
    }`}
  >
    <Icon size={16} />
    <span className="hidden sm:inline">{label}</span>
  </button>
);

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme?: ThemePreset;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose, theme }) => {
  const [activeTab, setActiveTab] = useState<'features' | 'voice' | 'secrets' | 'shortcuts'>('features');

  if (!isOpen) return null;

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const cardBg = isDark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-white border-gray-200 shadow-sm';
  const tabBg = isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-gray-50 border-gray-200';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-2xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border animate-in zoom-in duration-200`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <HelpCircle size={20} className="text-indigo-400"/>
            User Guide
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b ${tabBg}`}>
          <TabButton id="features" label="Features" icon={Zap} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
          <TabButton id="voice" label="Voice" icon={Mic} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
          <TabButton id="secrets" label="Secrets" icon={Shield} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
          <TabButton id="shortcuts" label="Shortcuts" icon={Command} activeTab={activeTab} onClick={setActiveTab} isDark={isDark} />
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'}`}>
          
          {activeTab === 'features' && (
            <div className="space-y-6">
              <section className={`p-4 rounded-xl border ${cardBg}`}>
                <h3 className={`text-sm font-bold ${textPrimary} flex items-center gap-2 mb-2`}>
                  <Heart size={16} className="text-pink-500" /> Relationship System
                </h3>
                <p className={`text-sm ${textSecondary} leading-relaxed`}>
                  Everything you do builds XP! Chatting, sending photos, using voice notes, and playing games all contribute.
                  Unlock <strong>Achievements</strong> and level up from "Stranger" to "Soulmate".
                </p>
              </section>

              <section className={`p-4 rounded-xl border ${cardBg}`}>
                <h3 className={`text-sm font-bold ${textPrimary} flex items-center gap-2 mb-2`}>
                  <Clapperboard size={16} className="text-purple-500" /> Advanced Roleplay
                </h3>
                <p className={`text-sm ${textSecondary} leading-relaxed`}>
                  Enter "Theater Mode" to set specific scenes (e.g., Fantasy, Sci-Fi) and modes (Actor, Narrator). 
                  Use <code>*asterisks*</code> for actions to make it immersive.
                </p>
              </section>

              <section className={`p-4 rounded-xl border ${cardBg}`}>
                <h3 className={`text-sm font-bold ${textPrimary} flex items-center gap-2 mb-2`}>
                  <Gift size={16} className="text-pink-400" /> Virtual Gifts
                </h3>
                <p className={`text-sm ${textSecondary} leading-relaxed`}>
                  Send virtual gifts like Roses or Chocolates to get a huge XP boost and trigger special reactions.
                </p>
              </section>

              <section className={`p-4 rounded-xl border ${cardBg}`}>
                <h3 className={`text-sm font-bold ${textPrimary} flex items-center gap-2 mb-2`}>
                  <Book size={16} className="text-emerald-400" /> Smart Journal
                </h3>
                <p className={`text-sm ${textSecondary} leading-relaxed`}>
                  Log your daily mood and habits. If you log a <strong>Dream</strong>, the AI will analyze it and interpret its meaning automatically!
                </p>
              </section>
            </div>
          )}

          {activeTab === 'voice' && (
             <div className="space-y-4">
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl mb-4">
                   <p className={`text-sm ${isDark ? 'text-indigo-200' : 'text-indigo-800'}`}>
                      Tap the <Mic size={14} className="inline" /> icon or just speak clearly to control the app.
                   </p>
                </div>

                <div className="grid gap-3">
                   {[
                      { cmd: "Send message [text]", desc: "Sends a message immediately" },
                      { cmd: "Open Settings", desc: "Opens the configuration menu" },
                      { cmd: "Play Game", desc: "Opens the Activities menu" },
                      { cmd: "Clear Input", desc: "Erases the text box" },
                      { cmd: "Start Roleplay", desc: "Opens Theater mode" },
                   ].map((item, i) => (
                      <div key={i} className={`flex items-center justify-between p-3 rounded-lg border ${cardBg}`}>
                         <code className="text-xs sm:text-sm font-mono text-pink-500 bg-pink-500/10 px-2 py-1 rounded">{item.cmd}</code>
                         <span className={`text-xs ${textSecondary}`}>{item.desc}</span>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {activeTab === 'secrets' && (
             <div className="space-y-6">
                <div className={`p-5 rounded-xl border ${cardBg}`}>
                   <h3 className={`text-sm font-bold ${textPrimary} flex items-center gap-2 mb-3`}>
                      <Shield size={16} className="text-orange-400" /> Security PIN
                   </h3>
                   <ul className={`space-y-3 text-sm ${textSecondary} list-disc pl-5`}>
                      <li>Default PIN is <code className="bg-slate-500/20 px-1 rounded">0000</code></li>
                      <li>Enable <strong>Decoy Mode</strong> to show a working calculator instead of a lock screen.</li>
                      <li>To unlock via Calculator: Type your PIN and press <strong>=</strong>.</li>
                   </ul>
                </div>

                <div className={`p-5 rounded-xl border ${cardBg}`}>
                   <h3 className={`text-sm font-bold ${textPrimary} flex items-center gap-2 mb-3`}>
                      <Zap size={16} className="text-yellow-400" /> Pro Tips
                   </h3>
                   <ul className={`space-y-3 text-sm ${textSecondary} list-disc pl-5`}>
                      <li><strong>Long Press</strong> any message to access reactions, pin, quote, or edit.</li>
                      <li>Double tap the header to quickly scroll to top (mobile behavior).</li>
                      <li>Enable <strong>Incognito Mode</strong> to chat without saving history.</li>
                   </ul>
                </div>
             </div>
          )}

          {activeTab === 'shortcuts' && (
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                   { key: "Ctrl + /", action: "Open Help" },
                   { key: "Ctrl + ,", action: "Open Settings" },
                   { key: "Ctrl + B", action: "Open Journal" },
                   { key: "Ctrl + M", action: "Open Memory" },
                   { key: "Esc", action: "Close Modal" },
                   { key: "Enter", action: "Send Message" },
                   { key: "Shift + Enter", action: "New Line" },
                ].map((s, i) => (
                   <div key={i} className={`flex items-center justify-between p-3 rounded-lg border ${cardBg}`}>
                      <kbd className={`text-xs font-mono font-bold ${isDark ? 'text-slate-300 bg-slate-700 border-slate-600' : 'text-slate-600 bg-slate-100 border-gray-300'} px-2 py-1 rounded border-b-2`}>{s.key}</kbd>
                      <span className={`text-xs ${textSecondary}`}>{s.action}</span>
                   </div>
                ))}
             </div>
          )}

        </div>
      </div>
    </div>
  );
};