import React, { useState, useRef } from 'react';
import { X, User, Heart, Brain, Save, Sparkles, ImageIcon, Trash2, Smile, Type, Zap } from 'lucide-react';
import { Companion, CharacterProfile, RelationshipState, AvatarConfig, ThemePreset } from '../types';
import { getLevelInfo } from '../lib/relationship';
import { PERSONALITY_TEMPLATES } from '../lib/constants';
import { TabButton, InputField, Slider, Select, TRAITS_LIST } from './SettingsModal';

interface CharacterDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  companion: Companion;
  onUpdateProfile: (updates: Partial<CharacterProfile>) => void;
  onUpdateRelationship: (updates: Partial<RelationshipState>) => void;
  onDeleteMemory: (id: string) => void;
  theme?: ThemePreset;
}

export const CharacterDetailsModal: React.FC<CharacterDetailsModalProps> = ({
  isOpen,
  onClose,
  companion,
  onUpdateProfile,
  onUpdateRelationship,
  onDeleteMemory,
  theme
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'relationship' | 'brain' | 'memories'>('relationship'); 
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const { profile, relationship, memory } = companion;
  const { current, progress } = getLevelInfo(relationship.xp);

  const handleAvatarChange = (updates: Partial<AvatarConfig>) => {
    onUpdateProfile({ avatar: { ...profile.avatar, ...updates } });
  };
  
  const handleCharChange = (field: keyof CharacterProfile, value: any) => {
    onUpdateProfile({ [field]: value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
         handleAvatarChange({ type: 'image', imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const applyTemplate = (key: string) => {
    const template = PERSONALITY_TEMPLATES[key];
    if (template) {
      onUpdateProfile(template);
    }
  };

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';
  const cardBg = isDark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-white border-gray-200 shadow-sm';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border animate-in zoom-in duration-200`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <div className="flex items-center gap-3">
             <div className={`w-10 h-10 rounded-full overflow-hidden border ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                {profile.avatar.imageUrl ? (
                   <img src={profile.avatar.imageUrl} className="w-full h-full object-cover" />
                ) : (
                   <div className={`w-full h-full flex items-center justify-center text-xl ${isDark ? 'bg-slate-800 text-white' : 'bg-slate-200 text-black'}`}>
                      {profile.avatar.emoji || profile.persona[0]}
                   </div>
                )}
             </div>
             <div>
                <h2 className={`text-lg font-bold leading-tight ${textPrimary}`}>{profile.persona}</h2>
                <div className={`text-xs ${textSecondary}`}>{relationship.status || 'Acquaintance'} • Level {current.level}</div>
             </div>
          </div>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full transition-colors ${textSecondary} ${isDark ? 'hover:text-white hover:bg-slate-800' : 'hover:text-black hover:bg-slate-200'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className={`flex border-b overflow-x-auto no-scrollbar ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-gray-200 bg-gray-50'}`}>
          <TabButton id="relationship" label="Status" icon={Heart} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="profile" label="Profile" icon={User} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="brain" label="Brain" icon={Sparkles} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="memories" label="Memories" icon={Brain} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'} scrollbar-track-transparent`}>
          
          {activeTab === 'profile' && (
             <div className="space-y-6">
                {/* Avatar Section */}
                <div className={`p-4 rounded-xl border ${cardBg}`}>
                   <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Avatar</h3>
                   <div className="grid grid-cols-3 gap-2">
                       <button 
                          onClick={() => handleAvatarChange({ type: 'initial' })}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs border transition-colors ${
                             profile.avatar.type === 'initial' 
                                ? 'bg-indigo-600 border-indigo-500 text-white' 
                                : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                          }`}
                       >
                          <Type size={16} className="mb-1" /> Initial
                       </button>
                       <button 
                          onClick={() => handleAvatarChange({ type: 'emoji' })}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs border transition-colors ${
                             profile.avatar.type === 'emoji' 
                                ? 'bg-indigo-600 border-indigo-500 text-white' 
                                : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                          }`}
                       >
                          <Smile size={16} className="mb-1" /> Emoji
                       </button>
                       <button 
                          onClick={() => fileInputRef.current?.click()}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs border transition-colors ${
                             profile.avatar.type === 'image' 
                                ? 'bg-indigo-600 border-indigo-500 text-white' 
                                : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                          }`}
                       >
                          <ImageIcon size={16} className="mb-1" /> Photo
                       </button>
                       <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                   </div>
                   {profile.avatar.type === 'emoji' && (
                      <div className="mt-3 flex items-center space-x-2">
                         <label className="text-xs text-slate-400">Emoji:</label>
                         <input 
                            type="text" 
                            value={profile.avatar.emoji || '😊'}
                            onChange={(e) => handleAvatarChange({ emoji: e.target.value })}
                            className={`border rounded-lg px-2 py-1 w-16 text-center focus:outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                            maxLength={2}
                         />
                      </div>
                   )}
                </div>

                <InputField label="Name" value={profile.persona} onChange={(v: string) => onUpdateProfile({ persona: v })} theme={theme} />
                
                {/* Gender Selector */}
                <div className="mb-4">
                   <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block ml-1">Gender</label>
                   <div className="flex space-x-2">
                       {['Female', 'Male', 'Non-binary'].map(g => (
                           <button
                               key={g}
                               onClick={() => onUpdateProfile({ gender: g })}
                               className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors ${
                                   profile.gender === g 
                                   ? 'bg-indigo-600 border-indigo-500 text-white' 
                                   : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-100')
                               }`}
                           >
                               {g}
                           </button>
                       ))}
                   </div>
                </div>

                <InputField label="Mood" value={profile.mood} onChange={(v: string) => onUpdateProfile({ mood: v })} theme={theme} />
                <InputField label="Context / Bio" value={profile.context} onChange={(v: string) => onUpdateProfile({ context: v })} rows={3} theme={theme} />
                
                <div className={`pt-4 border-t ${isDark ? 'border-slate-800/50' : 'border-gray-200'}`}>
                   <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Details</h3>
                   <div className="grid grid-cols-2 gap-4">
                      <InputField label="Hometown" value={profile.hometown} onChange={(v: string) => onUpdateProfile({ hometown: v })} theme={theme} />
                      <InputField label="Job" value={profile.occupation} onChange={(v: string) => onUpdateProfile({ occupation: v })} theme={theme} />
                   </div>
                   <InputField label="Hobbies" value={profile.hobbies} onChange={(v: string) => onUpdateProfile({ hobbies: v })} theme={theme} />
                </div>
             </div>
          )}

          {activeTab === 'brain' && (
             <div className="space-y-6">
                 {/* Templates */}
                <div>
                   <label className="text-xs uppercase tracking-wider text-slate-500 font-semibold mb-3 block">Quick Templates</label>
                   <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Object.entries(PERSONALITY_TEMPLATES).map(([key, temp]) => (
                         <button
                            key={key}
                            onClick={() => applyTemplate(key)}
                            className={`p-2 border rounded-xl text-left transition-all group ${cardBg} ${isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-50 hover:border-indigo-200'}`}
                         >
                            <div className={`font-semibold text-xs ${textPrimary} group-hover:text-indigo-500`}>{temp.persona?.split('&')[0]}</div>
                            <div className="text-[10px] text-slate-500 truncate">{temp.mood}</div>
                         </button>
                      ))}
                   </div>
                </div>

                <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />

                <div className="space-y-4">
                    {/* Traits Grid */}
                   <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider text-slate-500 font-semibold flex justify-between">
                         Personality Traits <span className="text-[10px] text-indigo-400 normal-case">(Select Multiple)</span>
                      </label>
                      <div className={`h-48 overflow-y-auto border rounded-xl p-3 scrollbar-thin ${isDark ? 'bg-slate-800/50 border-slate-700 scrollbar-thumb-slate-700' : 'bg-white border-gray-200 scrollbar-thumb-slate-300'}`}>
                         <div className="flex flex-wrap gap-2">
                            {TRAITS_LIST.map((trait) => {
                               const isActive = (profile.traits || '').includes(trait);
                               return (
                                  <button 
                                    key={trait}
                                    onClick={() => {
                                       const current = profile.traits ? profile.traits.split(', ').filter(Boolean) : [];
                                       const updated = isActive 
                                          ? current.filter(t => t !== trait) 
                                          : [...current, trait];
                                       handleCharChange('traits', updated.join(', '));
                                    }}
                                    className={`px-2 py-1 rounded text-xs border transition-all ${
                                       isActive 
                                       ? 'bg-indigo-600 border-indigo-500 text-white' 
                                       : (isDark ? 'bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600' : 'bg-gray-100 border-gray-200 text-slate-500 hover:bg-gray-200')
                                    }`}
                                  >
                                     {trait}
                                  </button>
                               );
                            })}
                         </div>
                      </div>
                   </div>

                   <Select 
                      label="Voice Style" 
                      value={profile.voiceStyle} 
                      options={['Formal', 'Casual', 'Slang', 'Poetic', 'Energetic', 'Soft', 'Professional', 'Cute', 'Rude', 'Deep', 'Raspy', 'Whispery', 'Glitchy']}
                      onChange={(v: string) => handleCharChange('voiceStyle', v)}
                      multi={true}
                      theme={theme}
                   />

                   <Select 
                      label="Humor Style" 
                      value={profile.humorStyle} 
                      options={['Dry', 'Silly', 'Sarcastic', 'Wholesome', 'Dark', 'Witty', 'Puns', 'Meme-heavy', 'Self-deprecating']}
                      onChange={(v: string) => handleCharChange('humorStyle', v)}
                      multi={true}
                      theme={theme}
                   />
                </div>

                <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />

                <Slider 
                   label="Humor Level" 
                   icon={Smile} 
                   value={profile.humorLevel} 
                   onChange={(v: number) => handleCharChange('humorLevel', v)}
                   minLabel="Serious" maxLabel="Hilarious"
                   theme={theme}
                />
                <Slider 
                   label="Flirt Level" 
                   icon={Heart} 
                   value={profile.flirtLevel} 
                   onChange={(v: number) => handleCharChange('flirtLevel', v)}
                   minLabel="Platonic" maxLabel="Romantic"
                   theme={theme}
                />
                <Slider 
                  label="Affection Level" 
                  icon={Heart} 
                  value={profile.affectionLevel} 
                  onChange={(v: number) => handleCharChange('affectionLevel', v)}
                  minLabel="Cold" maxLabel="Obsessed"
                  theme={theme}
               />
               <Slider 
                  label="Response Speed" 
                  icon={Zap} 
                  value={profile.responseSpeed} 
                  onChange={(v: number) => handleCharChange('responseSpeed', v)}
                  minLabel="Instant" maxLabel="Slow"
                  theme={theme}
               />
             </div>
          )}

          {activeTab === 'relationship' && (
             <div className="space-y-6">
                
                {/* Main Level Card */}
                <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 border border-indigo-500/20 rounded-2xl p-6 text-center relative overflow-hidden">
                   <div className="text-5xl mb-3 animate-bounce">{current.icon}</div>
                   <h3 className="text-2xl font-bold text-white mb-1">{current.name}</h3>
                   
                   {/* Editable XP */}
                   <div className="flex items-center justify-center space-x-2 mb-4 text-indigo-200 text-sm">
                      <span>Level {current.level} •</span>
                      <div className="flex items-center bg-black/20 rounded px-2 hover:bg-black/30 transition-colors">
                        <input 
                           type="number" 
                           value={relationship.xp} 
                           onChange={(e) => onUpdateRelationship({ xp: Math.max(0, parseInt(e.target.value) || 0) })}
                           className="bg-transparent w-20 text-center focus:outline-none text-white font-mono"
                        />
                        <span className="text-xs opacity-70 ml-1">XP</span>
                      </div>
                   </div>

                   <div className="relative pt-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div style={{ width: `${progress}%` }} className="h-full bg-gradient-to-r from-indigo-500 to-pink-500"></div>
                   </div>
                </div>

                {/* Relationship Status Editor */}
                <div className={`p-4 rounded-xl border ${cardBg}`}>
                   <h3 className={`text-sm font-bold mb-3 ${textPrimary}`}>Relationship Status</h3>
                   <div className="space-y-3">
                      <input 
                         type="text"
                         value={relationship.status || ''}
                         onChange={(e) => onUpdateRelationship({ status: e.target.value })}
                         placeholder="e.g. Best Friend, Wife, Rival..."
                         className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:border-indigo-500 ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                      />
                      <div className="flex flex-wrap gap-2">
                         {['Stranger', 'Friend', 'Best Friend', 'Partner', 'Spouse', 'Ex', 'Rival', 'Enemy'].map(status => (
                            <button
                               key={status}
                               onClick={() => onUpdateRelationship({ status })}
                               className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                                  relationship.status === status 
                                  ? 'bg-pink-600 border-pink-500 text-white' 
                                  : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-100')
                               }`}
                            >
                               {status}
                            </button>
                         ))}
                      </div>
                   </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                   <div className={`p-3 rounded-xl border text-center ${cardBg}`}>
                      <div className={`text-xl font-bold ${textPrimary}`}>{relationship.stats.messagesSent}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold">Messages</div>
                   </div>
                   <div className={`p-3 rounded-xl border text-center ${cardBg}`}>
                      <div className={`text-xl font-bold ${textPrimary}`}>{relationship.stats.streakDays}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold">Day Streak</div>
                   </div>
                   <div className={`p-3 rounded-xl border text-center ${cardBg}`}>
                      <div className={`text-xl font-bold ${textPrimary}`}>{relationship.stats.loveYous}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold">Love Yous</div>
                   </div>
                   <div className={`p-3 rounded-xl border text-center ${cardBg}`}>
                      <div className={`text-xl font-bold ${textPrimary}`}>{relationship.achievements.length}</div>
                      <div className="text-[10px] text-slate-500 uppercase font-bold">Awards</div>
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'memories' && (
             <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                   <span>{memory.length} memories stored</span>
                </div>
                {memory.length === 0 ? (
                   <div className="text-center py-10 opacity-50">
                      <Brain size={40} className="mx-auto mb-2" />
                      <p>No memories yet.</p>
                   </div>
                ) : (
                   memory.map(mem => (
                      <div key={mem.id} className={`p-3 rounded-xl border flex justify-between group ${cardBg}`}>
                         <div>
                            <p className={`text-sm ${textPrimary}`}>{mem.content}</p>
                            <div className="text-[10px] text-slate-500 mt-1 capitalize">{mem.category} • {new Date(mem.timestamp).toLocaleDateString()}</div>
                         </div>
                         <button 
                            onClick={() => onDeleteMemory(mem.id)}
                            className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                         >
                            <Trash2 size={14} />
                         </button>
                      </div>
                   ))
                )}
             </div>
          )}

        </div>

        {/* Footer */}
        <div className={`p-4 border-t backdrop-blur z-10 ${headerBg}`}>
          <button 
            onClick={onClose}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <Save size={18} />
            <span>Save Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};