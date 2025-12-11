import React, { useState, useRef } from 'react';
import { X, Download, Upload, FileText, Image as ImageIcon, Share2, Quote, User, Check, RefreshCw } from 'lucide-react';
import { toPng } from 'html-to-image';
import { Message, CharacterProfile, UserProfile, ThemeConfig, RelationshipState, ThemePreset } from '../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  charProfile: CharacterProfile;
  userProfile: UserProfile;
  themeConfig: ThemeConfig;
  relState: RelationshipState;
  quoteMessage?: Message | null;
  onRestore: (data: any) => void;
  theme?: ThemePreset;
}

export const ExportModal: React.FC<ExportModalProps> = ({ 
  isOpen, 
  onClose, 
  messages, 
  charProfile, 
  userProfile, 
  themeConfig,
  relState,
  quoteMessage,
  onRestore,
  theme
}) => {
  const [activeTab, setActiveTab] = useState<'data' | 'cards'>('data');
  const [cardType, setCardType] = useState<'profile' | 'quote'>(quoteMessage ? 'quote' : 'profile');
  const [cardStyle, setCardStyle] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // --- DATA HANDLERS ---
  const handleBackup = () => {
    try {
      const data = {
        version: 1,
        timestamp: Date.now(),
        chat_messages: localStorage.getItem('chat_messages'),
        char_profile: localStorage.getItem('char_profile'),
        user_profile: localStorage.getItem('user_profile'),
        theme_config: localStorage.getItem('theme_config'),
        ai_memories: localStorage.getItem('ai_memories'),
        relationship_state: localStorage.getItem('relationship_state'),
        journal_entries: localStorage.getItem('journal_entries'),
        security_config: localStorage.getItem('security_config'),
        notif_config: localStorage.getItem('notif_config')
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `companion-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert("Failed to generate backup.");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.version) {
          if (window.confirm("This will overwrite your current data. Are you sure?")) {
            onRestore(json);
            onClose();
          }
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Failed to parse backup file.");
      }
    };
    reader.readAsText(file);
  };

  const handleExportTxt = () => {
    const text = messages.map(m => {
      const time = new Date(m.timestamp).toLocaleString();
      const name = m.role === 'user' ? 'You' : charProfile.persona;
      return `[${time}] ${name}:\n${m.content || '[Media]'}\n`;
    }).join('\n-------------------\n');

    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-history-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // --- CARD HANDLERS ---
  const handleDownloadCard = async () => {
    if (cardRef.current) {
      try {
        const dataUrl = await toPng(cardRef.current, { 
            cacheBust: true, 
            pixelRatio: 2,
            backgroundColor: 'transparent'
        });
        const link = document.createElement('a');
        link.download = `companion-${cardType}-card.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error("Card generation failed", err);
        alert("Failed to generate image. Please try again.");
      }
    }
  };

  const CARD_GRADIENTS = [
    'from-indigo-500 to-purple-600',
    'from-pink-500 to-rose-500',
    'from-emerald-500 to-teal-500',
    'from-blue-500 to-cyan-500',
    'from-slate-800 to-slate-900'
  ];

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
            <Share2 size={20} className="text-indigo-400"/>
            Export & Share
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b ${tabBg}`}>
          <button onClick={() => setActiveTab('data')} className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'data' ? 'text-indigo-500 border-b-2 border-indigo-500' : textSecondary}`}>Data & Text</button>
          <button onClick={() => setActiveTab('cards')} className={`flex-1 py-3 text-sm font-medium transition-colors ${activeTab === 'cards' ? 'text-indigo-500 border-b-2 border-indigo-500' : textSecondary}`}>Image Cards</button>
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'} space-y-8`}>
          
          {activeTab === 'data' && (
            <div className="space-y-6 animate-in fade-in">
              <section className={`p-5 rounded-2xl border ${cardBg}`}>
                <h3 className={`text-sm font-bold ${textPrimary} mb-2 flex items-center gap-2`}>
                  <Download size={18} className="text-emerald-400" /> Backup Data
                </h3>
                <p className={`text-xs ${textSecondary} mb-4`}>
                  Save your entire profile, chat history, and memories to a JSON file. Useful for switching devices.
                </p>
                <button onClick={handleBackup} className={`w-full py-2.5 rounded-xl text-sm font-semibold border transition-all ${isDark ? 'bg-slate-800 border-slate-700 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500' : 'bg-white border-gray-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300'}`}>
                  Download Backup
                </button>
              </section>

              <section className={`p-5 rounded-2xl border ${cardBg}`}>
                <h3 className={`text-sm font-bold ${textPrimary} mb-2 flex items-center gap-2`}>
                  <Upload size={18} className="text-blue-400" /> Restore Data
                </h3>
                <p className={`text-xs ${textSecondary} mb-4`}>
                  Restore from a backup file. <span className="text-red-400 font-bold">Warning: This will overwrite current data.</span>
                </p>
                <button onClick={() => fileInputRef.current?.click()} className={`w-full py-2.5 rounded-xl text-sm font-semibold border transition-all ${isDark ? 'bg-slate-800 border-slate-700 text-blue-400 hover:bg-blue-500/10 hover:border-blue-500' : 'bg-white border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300'}`}>
                  Upload Backup File
                </button>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".json" />
              </section>

              <section className={`p-5 rounded-2xl border ${cardBg}`}>
                <h3 className={`text-sm font-bold ${textPrimary} mb-2 flex items-center gap-2`}>
                  <FileText size={18} className="text-slate-400" /> Export Chat Log
                </h3>
                <p className={`text-xs ${textSecondary} mb-4`}>
                  Download a readable text file of your conversation history.
                </p>
                <button onClick={handleExportTxt} className={`w-full py-2.5 rounded-xl text-sm font-semibold border transition-all ${isDark ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-slate-500' : 'bg-white border-gray-200 text-slate-600 hover:bg-gray-100 hover:border-gray-300'}`}>
                  Download Text Log
                </button>
              </section>
            </div>
          )}

          {activeTab === 'cards' && (
            <div className="space-y-6 animate-in fade-in">
              {/* Type Selection */}
              <div className="flex space-x-2">
                 <button onClick={() => setCardType('profile')} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${cardType === 'profile' ? 'bg-indigo-600 border-indigo-500 text-white' : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-gray-200 text-slate-600')}`}>Profile Card</button>
                 <button onClick={() => setCardType('quote')} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${cardType === 'quote' ? 'bg-indigo-600 border-indigo-500 text-white' : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-gray-200 text-slate-600')}`} disabled={!quoteMessage}>Quote Card</button>
              </div>

              {/* Card Preview Area */}
              <div className="flex justify-center">
                <div 
                   ref={cardRef}
                   className={`w-full max-w-sm aspect-[4/5] rounded-3xl overflow-hidden relative shadow-2xl flex flex-col p-6 text-white bg-gradient-to-br ${CARD_GRADIENTS[cardStyle]}`}
                >
                   {/* Background Elements */}
                   <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                   
                   {/* Card Content */}
                   <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
                      {cardType === 'profile' ? (
                         <>
                            <div className="w-24 h-24 rounded-full border-4 border-white/20 shadow-xl overflow-hidden mb-6">
                               {charProfile.avatar.imageUrl ? (
                                  <img src={charProfile.avatar.imageUrl} className="w-full h-full object-cover" />
                               ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-white/10 text-4xl">
                                     {charProfile.avatar.emoji || charProfile.persona[0]}
                                  </div>
                               )}
                            </div>
                            <h2 className="text-3xl font-bold mb-2">{charProfile.persona}</h2>
                            <div className="inline-flex items-center space-x-2 bg-white/20 px-3 py-1 rounded-full text-xs font-medium mb-6 backdrop-blur-sm">
                               <span>Level {relState.level}</span>
                               <span>•</span>
                               <span>{relState.status}</span>
                            </div>
                            <div className="grid grid-cols-2 gap-3 w-full">
                               <div className="bg-black/20 rounded-xl p-3 backdrop-blur-sm">
                                  <div className="text-xs opacity-70 uppercase tracking-wider">Messages</div>
                                  <div className="text-xl font-bold">{relState.stats.messagesSent}</div>
                               </div>
                               <div className="bg-black/20 rounded-xl p-3 backdrop-blur-sm">
                                  <div className="text-xs opacity-70 uppercase tracking-wider">Streak</div>
                                  <div className="text-xl font-bold">{relState.stats.streakDays} Days</div>
                               </div>
                            </div>
                         </>
                      ) : (
                         <>
                            <Quote size={48} className="opacity-50 mb-6" />
                            <p className="text-xl font-medium italic leading-relaxed mb-6">
                               "{quoteMessage?.content || "Select a message to quote"}"
                            </p>
                            <div className="flex items-center space-x-3 mt-auto">
                               <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm">
                                  {quoteMessage?.role === 'user' ? (userProfile.persona[0] || 'U') : (charProfile.avatar.emoji || charProfile.persona[0])}
                               </div>
                               <div className="text-left">
                                  <div className="text-sm font-bold">{quoteMessage?.role === 'user' ? userProfile.persona : charProfile.persona}</div>
                                  <div className="text-[10px] opacity-70">{new Date(quoteMessage?.timestamp || Date.now()).toLocaleDateString()}</div>
                               </div>
                            </div>
                         </>
                      )}
                   </div>

                   {/* Footer Branding */}
                   <div className="relative z-10 mt-6 pt-4 border-t border-white/20 flex justify-between items-center text-[10px] opacity-60 uppercase tracking-widest">
                      <span>AI Companion</span>
                      <span>{new Date().getFullYear()}</span>
                   </div>
                </div>
              </div>

              {/* Style Selector */}
              <div>
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Card Style</h3>
                 <div className="flex space-x-3 overflow-x-auto no-scrollbar pb-2">
                    {CARD_GRADIENTS.map((gradient, i) => (
                       <button
                          key={i}
                          onClick={() => setCardStyle(i)}
                          className={`w-10 h-10 rounded-full bg-gradient-to-br ${gradient} flex-shrink-0 transition-transform ${cardStyle === i ? 'scale-110 ring-2 ring-indigo-500 ring-offset-2 ring-offset-slate-900' : 'opacity-70 hover:opacity-100'}`}
                       />
                    ))}
                 </div>
              </div>

              {/* Action */}
              <button 
                 onClick={handleDownloadCard}
                 className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center space-x-2"
              >
                 <ImageIcon size={18} />
                 <span>Download Image</span>
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};