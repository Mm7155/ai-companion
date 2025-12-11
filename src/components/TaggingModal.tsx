
import React, { useState, useEffect } from 'react';
import { X, Folder, Tag, Plus, Check } from 'lucide-react';
import { Message, CHAT_FOLDERS, ChatFolder, ThemePreset } from '../types';

interface TaggingModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: Message | null;
  onSave: (messageId: string, folder: string | undefined, tags: string[]) => void;
  theme?: ThemePreset;
}

export const TaggingModal: React.FC<TaggingModalProps> = ({ isOpen, onClose, message, onSave, theme }) => {
  const [selectedFolder, setSelectedFolder] = useState<ChatFolder | 'none'>('none');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (message) {
      setSelectedFolder((message.folder as ChatFolder) || 'none');
      setTags(message.tags || []);
    } else {
      setSelectedFolder('none');
      setTags([]);
    }
    setTagInput('');
  }, [message, isOpen]);

  if (!isOpen || !message) return null;

  const handleAddTag = () => {
    const trimmed = tagInput.trim().toLowerCase().replace('#', '');
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleSave = () => {
    onSave(message.id, selectedFolder === 'none' ? undefined : selectedFolder, tags);
    onClose();
  };

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-md ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border animate-in zoom-in duration-200`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <Tag size={20} className="text-indigo-400"/>
            Organize Message
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        <div className={`flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'}`}>
          
          {/* Message Preview */}
          <div className={`p-4 rounded-xl border italic text-sm border-l-4 border-l-indigo-500 ${isDark ? 'bg-slate-800/50 border-slate-700/50 text-slate-300' : 'bg-gray-100 border-gray-200 text-slate-600'}`}>
             "{message.content.slice(0, 100)}{message.content.length > 100 ? '...' : ''}"
          </div>

          {/* Folders */}
          <div>
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Folder size={14} /> Assign Folder
             </h3>
             <div className="grid grid-cols-2 gap-2">
                <button
                   onClick={() => setSelectedFolder('none')}
                   className={`p-2 rounded-lg text-xs font-medium border text-left transition-all ${
                      selectedFolder === 'none' 
                      ? 'bg-slate-600 border-slate-500 text-white' 
                      : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-600 hover:bg-gray-50')
                   }`}
                >
                   None
                </button>
                {CHAT_FOLDERS.filter(f => f.id !== 'all').map(folder => (
                   <button
                      key={folder.id}
                      onClick={() => setSelectedFolder(folder.id)}
                      className={`p-2 rounded-lg text-xs font-medium border text-left transition-all flex items-center gap-2 ${
                         selectedFolder === folder.id 
                         ? 'bg-indigo-600/20 border-indigo-500 text-indigo-500' 
                         : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-600 hover:bg-gray-50')
                      }`}
                   >
                      <span>{folder.icon}</span>
                      {folder.label}
                   </button>
                ))}
             </div>
          </div>

          {/* Tags */}
          <div>
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Tag size={14} /> Hashtags
             </h3>
             
             <div className="flex space-x-2 mb-3">
                <div className="flex-1 relative">
                   <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">#</span>
                   <input 
                      type="text" 
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                      placeholder="funny, important..."
                      className={`w-full border rounded-lg pl-6 pr-3 py-2 text-sm focus:outline-none focus:border-indigo-500 ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                   />
                </div>
                <button 
                   onClick={handleAddTag}
                   disabled={!tagInput.trim()}
                   className="p-2 bg-indigo-600 rounded-lg text-white disabled:opacity-50 hover:bg-indigo-500"
                >
                   <Plus size={20} />
                </button>
             </div>

             <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                   <span key={tag} className="px-2 py-1 bg-indigo-500/20 text-indigo-500 rounded-md text-xs border border-indigo-500/30 flex items-center gap-1 group">
                      #{tag}
                      <button onClick={() => handleRemoveTag(tag)} className={`hover:${isDark ? 'text-white' : 'text-black'}`}><X size={12} /></button>
                   </span>
                ))}
                {tags.length === 0 && <span className="text-xs text-slate-500 italic">No tags added yet.</span>}
             </div>
          </div>

        </div>

        <div className={`p-4 border-t backdrop-blur z-10 ${headerBg}`}>
          <button 
            onClick={handleSave}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <Check size={18} />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
