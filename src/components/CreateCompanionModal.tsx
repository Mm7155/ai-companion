import React, { useState } from 'react';
import { X, User, Sparkles, Check, Smile, Type } from 'lucide-react';
import { ThemePreset } from '../types';
import { PERSONALITY_TEMPLATES } from '../lib/constants';

interface CreateCompanionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, templateId: string, avatarEmoji: string, gender: string) => void;
  theme?: ThemePreset;
}

export const CreateCompanionModal: React.FC<CreateCompanionModalProps> = ({ isOpen, onClose, onCreate, theme }) => {
  const [name, setName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('supportive');
  const [avatarEmoji, setAvatarEmoji] = useState('😊');
  const [gender, setGender] = useState('Female');

  if (!isOpen) return null;

  const handleCreate = () => {
    if (!name.trim()) {
      alert("Please enter a name");
      return;
    }
    onCreate(name, selectedTemplate, avatarEmoji, gender);
    // Reset
    setName('');
    setSelectedTemplate('supportive');
    setAvatarEmoji('😊');
    setGender('Female');
    onClose();
  };

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const cardBg = isDark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-white border-gray-200 shadow-sm';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-md ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border animate-in zoom-in duration-200`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <User size={20} className="text-indigo-400"/>
            New Companion
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-700 space-y-6">
          
          {/* Name & Avatar */}
          <div className="flex items-center space-x-4">
             <div className="flex-col flex items-center space-y-2">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl border-2 ${isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}>
                   {avatarEmoji}
                </div>
                <input 
                   type="text" 
                   value={avatarEmoji}
                   onChange={(e) => setAvatarEmoji(e.target.value)}
                   className={`w-12 border rounded text-center text-sm py-1 focus:border-indigo-500 focus:outline-none ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                   maxLength={2}
                />
             </div>
             <div className="flex-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Name</label>
                <input 
                   type="text" 
                   value={name} 
                   onChange={(e) => setName(e.target.value)}
                   placeholder="e.g. Sarah"
                   className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-all mb-3 ${isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                   autoFocus
                />

                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 block">Gender</label>
                <div className="flex space-x-2">
                    {['Female', 'Male', 'Non-binary'].map(g => (
                        <button
                            key={g}
                            onClick={() => setGender(g)}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                                gender === g 
                                ? 'bg-indigo-600 border-indigo-500 text-white' 
                                : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-100')
                            }`}
                        >
                            {g}
                        </button>
                    ))}
                </div>
             </div>
          </div>

          {/* Personality Template */}
          <div>
             <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles size={14} /> Personality
             </h3>
             <div className="grid grid-cols-2 gap-3">
                {Object.entries(PERSONALITY_TEMPLATES).map(([key, temp]) => (
                   <button
                      key={key}
                      onClick={() => setSelectedTemplate(key)}
                      className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden ${
                         selectedTemplate === key 
                         ? 'bg-indigo-600/20 border-indigo-500' 
                         : (isDark ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-gray-200 hover:bg-gray-50')
                      }`}
                   >
                      <div className={`font-bold text-sm ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{temp.persona?.split('&')[0]}</div>
                      <div className="text-[10px] text-slate-500 mt-1">{temp.mood}</div>
                      {selectedTemplate === key && (
                         <div className="absolute top-2 right-2 text-indigo-400">
                            <Check size={14} />
                         </div>
                      )}
                   </button>
                ))}
             </div>
          </div>

        </div>

        {/* Footer */}
        <div className={`p-4 border-t backdrop-blur z-10 ${headerBg}`}>
          <button 
            onClick={handleCreate}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <Check size={18} />
            <span>Create Companion</span>
          </button>
        </div>
      </div>
    </div>
  );
};