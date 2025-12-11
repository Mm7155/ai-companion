
import React, { useState, useEffect } from 'react';
import { X, Book, Moon, Check, BarChart2, Calendar, Edit3, Sparkles, ChevronRight, RefreshCw } from 'lucide-react';
import { JournalEntry, MOODS_LIST, HABITS_LIST, JOURNAL_PROMPTS, MoodType, ThemePreset } from '../types';

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: JournalEntry[];
  onSave: (entry: JournalEntry) => void;
  onInterpretDream: (dream: string) => Promise<string>;
  theme?: ThemePreset;
}

export const JournalModal: React.FC<JournalModalProps> = ({ isOpen, onClose, entries, onSave, onInterpretDream, theme }) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'history' | 'insights'>('daily');
  const [isInterpreting, setIsInterpreting] = useState(false);
  
  // Form State
  const [mood, setMood] = useState<MoodType | null>(null);
  const [habits, setHabits] = useState<string[]>([]);
  const [reflection, setReflection] = useState('');
  const [dream, setDream] = useState('');
  const [dreamInterpretation, setDreamInterpretation] = useState('');
  const [prompt, setPrompt] = useState(JOURNAL_PROMPTS[0]);

  useEffect(() => {
    if (isOpen) {
      const today = new Date().toISOString().split('T')[0];
      const existing = entries.find(e => e.date === today);
      if (existing) {
        setMood(existing.mood);
        setHabits(existing.habits);
        setReflection(existing.reflection);
        setDream(existing.dream);
        setDreamInterpretation(existing.dreamInterpretation || '');
        setPrompt(existing.promptQuestion);
      } else {
        setMood(null);
        setHabits([]);
        setReflection('');
        setDream('');
        setDreamInterpretation('');
        setPrompt(JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)]);
      }
    }
  }, [isOpen, entries]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!mood) {
      alert("Please select a mood for today!");
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const entry: JournalEntry = {
      id: today,
      date: today,
      timestamp: Date.now(),
      mood,
      habits,
      promptQuestion: prompt,
      reflection,
      dream,
      dreamInterpretation
    };
    onSave(entry);
    onClose();
  };

  const handleInterpret = async () => {
    if (!dream) return;
    setIsInterpreting(true);
    const result = await onInterpretDream(dream);
    setDreamInterpretation(result);
    setIsInterpreting(false);
  };

  const toggleHabit = (id: string) => {
    setHabits(prev => prev.includes(id) ? prev.filter(h => h !== id) : [...prev, id]);
  };

  const getMoodCount = (type: MoodType) => entries.filter(e => e.mood === type).length;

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
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-2xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <Book size={20} className="text-emerald-400"/>
            Daily Journal
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className={`flex border-b ${tabBg}`}>
          <button onClick={() => setActiveTab('daily')} className={`flex-1 py-3 text-xs sm:text-sm font-medium ${activeTab === 'daily' ? 'text-emerald-400 border-b-2 border-emerald-400' : textSecondary}`}>Today's Log</button>
          <button onClick={() => setActiveTab('insights')} className={`flex-1 py-3 text-xs sm:text-sm font-medium ${activeTab === 'insights' ? 'text-emerald-400 border-b-2 border-emerald-400' : textSecondary}`}>Insights</button>
          <button onClick={() => setActiveTab('history')} className={`flex-1 py-3 text-xs sm:text-sm font-medium ${activeTab === 'history' ? 'text-emerald-400 border-b-2 border-emerald-400' : textSecondary}`}>History</button>
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'} scrollbar-track-transparent`}>
          
          {activeTab === 'daily' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
              {/* Mood */}
              <section>
                <h3 className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'} uppercase tracking-wider mb-4 flex items-center gap-2`}>
                   <div className="w-1 h-4 bg-emerald-500 rounded-full"></div> How are you feeling?
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {MOODS_LIST.map((m) => (
                    <button
                      key={m.label}
                      onClick={() => setMood(m.label)}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                        mood === m.label 
                          ? 'bg-slate-800 border-emerald-500 ring-1 ring-emerald-500/50' 
                          : (isDark ? 'bg-slate-800/30 border-slate-700/50 hover:bg-slate-800' : 'bg-white border-gray-200 hover:bg-gray-50')
                      }`}
                    >
                      <span className="text-2xl mb-1 filter drop-shadow-md">{m.emoji}</span>
                      <span className={`text-[10px] font-medium ${mood === m.label ? (isDark ? 'text-white' : 'text-black') : 'text-slate-400'}`}>{m.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Habits */}
              <section>
                <h3 className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'} uppercase tracking-wider mb-4 flex items-center gap-2`}>
                   <div className="w-1 h-4 bg-blue-500 rounded-full"></div> Habits
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {HABITS_LIST.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => toggleHabit(h.id)}
                      className={`flex items-center space-x-3 p-3 rounded-xl border transition-all text-left ${
                        habits.includes(h.id)
                          ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          : (isDark ? 'bg-slate-800/30 border-slate-700/50 text-slate-400 hover:bg-slate-800' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                         habits.includes(h.id) ? 'bg-blue-500 border-blue-500' : (isDark ? 'border-slate-600' : 'border-gray-300')
                      }`}>
                         {habits.includes(h.id) && <Check size={12} className="text-white" />}
                      </div>
                      <span className="text-sm font-medium">{h.label}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Reflection */}
              <section>
                <div className="flex items-center justify-between mb-3">
                   <h3 className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'} uppercase tracking-wider flex items-center gap-2`}>
                      <div className="w-1 h-4 bg-purple-500 rounded-full"></div> Daily Reflection
                   </h3>
                   <button onClick={() => setPrompt(JOURNAL_PROMPTS[Math.floor(Math.random() * JOURNAL_PROMPTS.length)])} className={`text-xs ${textSecondary} hover:${textPrimary} flex items-center gap-1`}>
                      <RefreshCw size={12} /> New Prompt
                   </button>
                </div>
                <div className={`rounded-xl p-4 border ${cardBg}`}>
                   <p className="text-sm text-purple-400 font-medium mb-3 italic">"{prompt}"</p>
                   <textarea 
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                      placeholder="Write your thoughts here..."
                      className={`w-full border rounded-lg p-3 text-sm focus:outline-none focus:border-purple-500 transition-colors h-24 resize-none ${isDark ? 'bg-slate-900/50 border-slate-700 text-slate-200' : 'bg-white border-gray-200 text-black'}`}
                   />
                </div>
              </section>

              {/* Dream Journal */}
              <section>
                <h3 className={`text-sm font-bold ${isDark ? 'text-slate-300' : 'text-slate-600'} uppercase tracking-wider mb-4 flex items-center gap-2`}>
                   <div className="w-1 h-4 bg-indigo-500 rounded-full"></div> Dream Log
                </h3>
                <div className={`rounded-xl p-4 border ${cardBg}`}>
                   <div className="flex items-start space-x-3 mb-3">
                      <Moon size={18} className="text-indigo-400 mt-1 shrink-0" />
                      <textarea 
                        value={dream}
                        onChange={(e) => setDream(e.target.value)}
                        placeholder="What did you dream about last night?"
                        className={`w-full border rounded-lg p-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors h-24 resize-none ${isDark ? 'bg-slate-900/50 border-slate-700 text-slate-200' : 'bg-white border-gray-200 text-black'}`}
                      />
                   </div>
                   
                   {dreamInterpretation ? (
                      <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-lg p-3 mt-3 animate-in fade-in">
                         <div className="flex items-center space-x-2 mb-2 text-indigo-300">
                            <Sparkles size={14} />
                            <span className="text-xs font-bold uppercase tracking-wider">Dream Interpretation</span>
                         </div>
                         <p className="text-xs text-indigo-200 leading-relaxed italic">{dreamInterpretation}</p>
                      </div>
                   ) : (
                      dream.length > 10 && (
                         <button 
                            onClick={handleInterpret}
                            disabled={isInterpreting}
                            className="w-full mt-2 py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold border border-indigo-500/30 flex items-center justify-center space-x-2 transition-all"
                         >
                            {isInterpreting ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            <span>{isInterpreting ? "Analyzing..." : "Analyze Dream Meaning"}</span>
                         </button>
                      )
                   )}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="space-y-6 animate-in fade-in">
               <div className={`p-6 rounded-2xl border text-center ${cardBg}`}>
                  <h3 className={`text-sm font-bold ${isDark ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-wider mb-6`}>Mood Distribution</h3>
                  <div className="flex items-end justify-center space-x-3 h-40">
                     {MOODS_LIST.map(m => {
                        const count = getMoodCount(m.label);
                        const height = entries.length ? (count / entries.length) * 100 : 0;
                        return (
                           <div key={m.label} className="flex flex-col items-center group w-8 sm:w-10">
                              <div className={`relative w-full flex items-end justify-center h-32 rounded-t-lg overflow-hidden ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                                 <div 
                                    style={{ height: `${height}%` }} 
                                    className={`w-full ${m.color} transition-all duration-500 opacity-70 group-hover:opacity-100`}
                                 />
                                 <div className={`absolute top-0 text-[10px] ${isDark ? 'text-white' : 'text-black'} font-bold mt-1 opacity-0 group-hover:opacity-100 transition-opacity`}>
                                    {count}
                                 </div>
                              </div>
                              <div className="mt-2 text-xl">{m.emoji}</div>
                           </div>
                        );
                     })}
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className={`p-4 rounded-2xl border ${cardBg}`}>
                     <h3 className={`text-xs font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-wider mb-2`}>Total Entries</h3>
                     <p className={`text-3xl font-bold ${textPrimary}`}>{entries.length}</p>
                  </div>
                  <div className={`p-4 rounded-2xl border ${cardBg}`}>
                     <h3 className={`text-xs font-bold ${isDark ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-wider mb-2`}>Dream Logs</h3>
                     <p className="text-3xl font-bold text-indigo-400">{entries.filter(e => e.dream).length}</p>
                  </div>
               </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4 animate-in fade-in">
               {entries.length === 0 ? (
                  <div className={`text-center py-10 opacity-50 ${textSecondary}`}>
                     <Book size={40} className="mx-auto mb-2" />
                     <p>No entries yet</p>
                  </div>
               ) : (
                  [...entries].reverse().map(entry => (
                     <div key={entry.id} className={`border p-4 rounded-xl transition-colors ${cardBg} ${isDark ? 'hover:bg-slate-800/60' : 'hover:bg-gray-50'}`}>
                        <div className="flex items-start justify-between mb-2">
                           <div>
                              <div className={`flex items-center space-x-2 mb-1 ${textPrimary}`}>
                                 <span className="text-sm font-bold">{new Date(entry.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric'})}</span>
                                 <span className="text-lg" title={entry.mood}>{MOODS_LIST.find(m => m.label === entry.mood)?.emoji}</span>
                              </div>
                              <div className="flex space-x-1">
                                 {entry.habits.map(h => (
                                    <span key={h} className="text-[10px] bg-blue-900/30 text-blue-300 px-1.5 py-0.5 rounded border border-blue-500/20">{HABITS_LIST.find(hab => hab.id === h)?.label}</span>
                                 ))}
                              </div>
                           </div>
                           <Edit3 size={14} className="text-slate-400" />
                        </div>
                        {entry.reflection && (
                           <p className={`text-xs ${textSecondary} italic border-l-2 border-slate-500 pl-2 my-2 line-clamp-2`}>"{entry.reflection}"</p>
                        )}
                        {entry.dream && (
                           <div className="flex items-center space-x-2 text-xs text-indigo-400 mt-2">
                              <Moon size={12} />
                              <span>Dream Logged</span>
                           </div>
                        )}
                     </div>
                  ))
               )}
            </div>
          )}

        </div>

        {/* Footer */}
        {activeTab === 'daily' && (
           <div className={`p-4 border-t backdrop-blur z-10 ${headerBg}`}>
             <button 
               onClick={handleSave}
               className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-emerald-600/20 active:scale-[0.98] flex items-center justify-center space-x-2"
             >
               <Check size={18} />
               <span>Save Entry</span>
             </button>
           </div>
        )}
      </div>
    </div>
  );
};
