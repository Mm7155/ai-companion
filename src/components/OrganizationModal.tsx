
import React, { useState, useMemo } from 'react';
import { X, Search, Filter, Calendar, Image as ImageIcon, Mic, User, Hash, FolderOpen, ArrowRight } from 'lucide-react';
import { Message, CHAT_FOLDERS, ChatFolder, ThemePreset } from '../types';

interface OrganizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  onJumpToMessage: (messageId: string) => void;
  theme?: ThemePreset;
}

export const OrganizationModal: React.FC<OrganizationModalProps> = ({ isOpen, onClose, messages, onJumpToMessage, theme }) => {
  const [activeFolder, setActiveFolder] = useState<ChatFolder>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    hasMedia: false,
    hasVoice: false,
    isFavorite: false,
    isPinned: false
  });

  const filteredMessages = useMemo(() => {
    return messages.filter(msg => {
      // Folder Filter
      if (activeFolder === 'favorites' && !msg.isFavorite) return false;
      if (activeFolder !== 'all' && activeFolder !== 'favorites' && msg.folder !== activeFolder) return false;

      // Type Filters
      if (filters.hasMedia && (!msg.images || msg.images.length === 0)) return false;
      if (filters.hasVoice && !msg.audio) return false;
      if (filters.isFavorite && !msg.isFavorite) return false;
      if (filters.isPinned && !msg.isPinned) return false;

      // Text Search
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const contentMatch = msg.content?.toLowerCase().includes(query);
        const tagMatch = msg.tags?.some(t => t.toLowerCase().includes(query));
        if (!contentMatch && !tagMatch) return false;
      }

      return true;
    }).reverse(); // Newest first
  }, [messages, activeFolder, searchQuery, filters]);

  if (!isOpen) return null;

  const toggleFilter = (key: keyof typeof filters) => {
    setFilters(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const sidebarBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-gray-50 border-gray-200';
  const contentBg = isDark ? 'bg-slate-900/50' : 'bg-white';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const cardBg = isDark ? 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800' : 'bg-white border-gray-200 hover:bg-gray-50 hover:border-indigo-300';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-[85vh] sm:max-w-4xl ${modalBg} sm:rounded-3xl shadow-2xl flex overflow-hidden border`}>
        
        {/* Sidebar (Folders) */}
        <div className={`w-16 sm:w-64 border-r flex flex-col flex-shrink-0 ${sidebarBg}`}>
           <div className={`p-4 border-b flex items-center space-x-2 ${isDark ? 'border-slate-800' : 'border-gray-200'}`}>
              <FolderOpen className="text-indigo-400" />
              <span className={`font-bold hidden sm:inline ${textPrimary}`}>Library</span>
           </div>
           
           <div className="flex-1 overflow-y-auto py-2">
              {CHAT_FOLDERS.map(folder => (
                 <button
                    key={folder.id}
                    onClick={() => setActiveFolder(folder.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 transition-colors ${
                       activeFolder === folder.id 
                       ? 'bg-indigo-600/10 text-indigo-500 border-r-2 border-indigo-500' 
                       : `${textSecondary} ${isDark ? 'hover:bg-slate-800 hover:text-slate-200' : 'hover:bg-gray-100 hover:text-slate-800'}`
                    }`}
                 >
                    <span className="text-xl">{folder.icon}</span>
                    <span className="text-sm font-medium hidden sm:inline">{folder.label}</span>
                 </button>
              ))}
           </div>
        </div>

        {/* Main Content */}
        <div className={`flex-1 flex flex-col min-w-0 ${contentBg}`}>
           {/* Header / Search */}
           <div className={`p-4 border-b flex flex-col space-y-3 ${headerBg}`}>
              <div className="flex items-center justify-between">
                 <h2 className={`text-lg font-bold flex items-center gap-2 ${textPrimary}`}>
                    <Search size={18} className="text-slate-400"/> Search History
                 </h2>
                 <button onClick={onClose} className={`p-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white bg-slate-800' : 'hover:text-black bg-gray-100'}`}>
                    <X size={18} />
                 </button>
              </div>
              
              <div className="relative">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                 <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search messages, tags, dates..."
                    className={`w-full border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 ${isDark ? 'bg-slate-950 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                 />
              </div>

              {/* Filters */}
              <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-1">
                 <button 
                    onClick={() => toggleFilter('hasMedia')}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                       filters.hasMedia 
                       ? 'bg-indigo-600 border-indigo-500 text-white' 
                       : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-gray-200 text-slate-600')
                    }`}
                 >
                    <ImageIcon size={12} /> <span>Images</span>
                 </button>
                 <button 
                    onClick={() => toggleFilter('hasVoice')}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                       filters.hasVoice 
                       ? 'bg-indigo-600 border-indigo-500 text-white' 
                       : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-gray-200 text-slate-600')
                    }`}
                 >
                    <Mic size={12} /> <span>Voice</span>
                 </button>
                 <button 
                    onClick={() => toggleFilter('isFavorite')}
                    className={`flex items-center space-x-1 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                       filters.isFavorite 
                       ? 'bg-amber-600 border-amber-500 text-white' 
                       : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400' : 'bg-white border-gray-200 text-slate-600')
                    }`}
                 >
                    <Filter size={12} /> <span>Starred</span>
                 </button>
              </div>
           </div>

           {/* Results List */}
           <div className={`flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'}`}>
              {filteredMessages.length === 0 ? (
                 <div className={`flex flex-col items-center justify-center h-full opacity-50 ${textSecondary}`}>
                    <Search size={48} className="mb-4" />
                    <p>No messages found</p>
                 </div>
              ) : (
                 filteredMessages.map(msg => (
                    <div 
                       key={msg.id} 
                       onClick={() => { onJumpToMessage(msg.id); onClose(); }}
                       className={`group border rounded-xl p-4 cursor-pointer transition-all ${cardBg}`}
                    >
                       <div className="flex justify-between items-start mb-2">
                          <div className="flex items-center space-x-2">
                             <div className={`w-2 h-2 rounded-full ${msg.role === 'user' ? 'bg-indigo-500' : 'bg-pink-500'}`}></div>
                             <span className={`text-xs font-bold ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{msg.role === 'user' ? 'You' : 'Companion'}</span>
                             <span className="text-[10px] text-slate-500">{new Date(msg.timestamp).toLocaleString()}</span>
                          </div>
                          <ArrowRight size={14} className="text-slate-400 group-hover:text-indigo-500 transition-colors opacity-0 group-hover:opacity-100" />
                       </div>
                       
                       <p className={`text-sm line-clamp-2 ${textPrimary}`}>
                          {msg.content || (msg.audio ? "🎤 Voice Message" : (msg.images ? "📷 Image" : "Media"))}
                       </p>

                       {(msg.folder || (msg.tags && msg.tags.length > 0)) && (
                          <div className={`flex items-center gap-2 mt-3 pt-2 border-t ${isDark ? 'border-slate-700/50' : 'border-gray-200'}`}>
                             {msg.folder && (
                                <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded ${isDark ? 'bg-slate-700 text-slate-300' : 'bg-gray-200 text-slate-700'}`}>
                                   <FolderOpen size={10} /> {CHAT_FOLDERS.find(f => f.id === msg.folder)?.label || msg.folder}
                                </span>
                             )}
                             {msg.tags?.map(tag => (
                                <span key={tag} className="text-[10px] text-indigo-500">#{tag}</span>
                             ))}
                          </div>
                       )}
                    </div>
                 ))
              )}
           </div>
        </div>
        
      </div>
    </div>
  );
};
