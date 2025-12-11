import React, { useState, useRef } from 'react';
import { 
  X, Save, User, Sparkles, RefreshCw, Smile, Heart, Brain, 
  MessageCircle, MapPin, Briefcase, Music, Utensils, Bell, 
  ImageIcon, Type, Accessibility, Languages, Eye, Zap, 
  HelpCircle, Key, Settings as SettingsIcon,
  Shield, Lock, Calculator, AlertTriangle, EyeOff, UserX, Clock 
} from 'lucide-react';
import { CharacterProfile, UserProfile, NotificationConfig, AvatarConfig, AccessibilityConfig, ThemePreset, SecurityConfig } from '../types';
import { PERSONALITY_TEMPLATES } from '../lib/constants';

export const TRAITS_LIST = [
  "Affectionate", "Argumentative", "Bold", "Calm", "Chaotic", "Cheerful", "Clingy", "Cold", "Confident", "Curious", 
  "Dark", "Dramatic", "Dry", "Energetic", "Flirty", "Funny", "Gentle", "Goth", "Grumpy", "Happy", 
  "Helpful", "Honest", "Humble", "Impulsive", "Intelligent", "Introverted", "Jealous", "Kind", "Lazy", "Logical", 
  "Loud", "Loving", "Loyal", "Mean", "Messy", "Motherly", "Mysterious", "Naughty", "Neat", "Nervous", 
  "Obsessive", "Optimistic", "Orderly", "Passionate", "Patient", "Pessimistic", "Playful", "Polite", "Possessive", "Protective", 
  "Quiet", "Romantic", "Rude", "Sarcastic", "Sassy", "Serious", "Shy", "Silly", "Smart", "Stoic", 
  "Strict", "Stubborn", "Supportive", "Sweet", "Teasing", "Timid", "Tsundere", "Wholesome", "Wild", "Wise", 
  "Witty", "Yandere"
];

// --- External Helper Components ---

export const TabButton = ({ id, label, icon: Icon, activeTab, onClick, theme }: any) => (
  <button
    onClick={() => onClick(id)}
    className={`flex-1 py-3 flex items-center justify-center space-x-1 sm:space-x-2 border-b-2 transition-colors text-xs sm:text-sm ${
      activeTab === id 
        ? 'border-indigo-500 text-indigo-500 font-medium' 
        : `border-transparent ${theme?.mode === 'dark' ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-800'}`
    }`}
  >
    <Icon size={16} />
    <span className="hidden sm:inline">{label}</span>
  </button>
);

export const InputField = ({ label, value, onChange, rows = 2, icon: Icon, theme }: any) => (
  <div className="mb-4">
    <label className={`flex items-center space-x-2 text-xs uppercase tracking-wider font-semibold mb-2 ml-1 ${theme?.mode === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>
      {Icon && <Icon size={12} />}
      <span>{label}</span>
    </label>
    <textarea
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      className={`w-full rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all resize-none ${
        theme?.mode === 'dark' 
          ? 'bg-slate-800/50 border border-slate-700 text-slate-200 placeholder-slate-600' 
          : 'bg-white border border-gray-200 text-slate-900 placeholder-slate-400'
      }`}
    />
  </div>
);

export const Slider = ({ label, value, onChange, icon: Icon, minLabel, maxLabel, theme }: any) => (
   <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
         <label className={`flex items-center space-x-2 text-xs uppercase tracking-wider font-semibold ${theme?.mode === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>
            {Icon && <Icon size={12} />}
            <span>{label}</span>
         </label>
         <span className="text-xs font-mono text-indigo-500">{value}%</span>
      </div>
      <input 
         type="range" 
         min="0" max="100" 
         value={value || 0} 
         onChange={(e) => onChange(parseInt(e.target.value))}
         className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-indigo-500 bg-slate-200 dark:bg-slate-700"
      />
      <div className={`flex justify-between text-[10px] mt-1 ${theme?.mode === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
         <span>{minLabel}</span>
         <span>{maxLabel}</span>
      </div>
   </div>
);

export const Select = ({ label, value, options, onChange, multi = false, theme }: any) => {
  const selectedValues = multi ? (value ? value.split(', ').filter(Boolean) : []) : [value];

  const handleSelect = (opt: string) => {
    if (multi) {
      if (selectedValues.includes(opt)) {
        const newValue = selectedValues.filter((v: string) => v !== opt).join(', ');
        onChange(newValue);
      } else {
        const newValue = [...selectedValues, opt].join(', ');
        onChange(newValue);
      }
    } else {
      onChange(opt);
    }
  };

  return (
    <div className="mb-4">
      <label className={`block text-xs uppercase tracking-wider font-semibold mb-2 ml-1 ${theme?.mode === 'dark' ? 'text-slate-500' : 'text-slate-600'}`}>
         {label} {multi && <span className="text-[10px] normal-case text-indigo-400">(Select multiple)</span>}
      </label>
      <div className="flex flex-wrap gap-2">
         {options.map((opt: string) => {
            const isSelected = selectedValues.includes(opt);
            return (
              <button
                 key={opt}
                 onClick={() => handleSelect(opt)}
                 className={`py-2 px-3 text-xs rounded-lg transition-all border ${
                    isSelected
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow' 
                    : (theme?.mode === 'dark' 
                        ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200 hover:bg-slate-700' 
                        : 'bg-white border-gray-200 text-slate-500 hover:text-slate-900 hover:bg-gray-50')
                 }`}
              >
                 {opt}
                 {isSelected && multi && <span className="ml-1 opacity-70">×</span>}
              </button>
            );
         })}
      </div>
    </div>
  );
};

export const Toggle = ({ label, checked, onChange, description, icon: Icon, theme, disabled }: any) => (
  <div className={`flex items-center justify-between p-4 rounded-xl border mb-3 transition-all ${
     disabled ? 'opacity-50 pointer-events-none' : ''
  } ${
     theme?.mode === 'dark' ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-gray-200'
  }`}>
    <div className="flex items-start space-x-3 mr-4">
      {Icon && (
         <div className={`p-2 rounded-lg mt-0.5 ${theme?.mode === 'dark' ? 'bg-slate-800 text-slate-400' : 'bg-gray-100 text-slate-500'}`}>
            <Icon size={18} />
         </div>
      )}
      <div>
         <div className={`text-sm font-semibold ${theme?.mode === 'dark' ? 'text-slate-200' : 'text-slate-900'}`}>{label}</div>
         {description && <div className={`text-xs mt-1 ${theme?.mode === 'dark' ? 'text-slate-500' : 'text-slate-500'}`}>{description}</div>}
      </div>
    </div>
    <button 
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${
        checked ? 'bg-indigo-600' : 'bg-slate-400'
      }`}
    >
      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-0'
      }`} />
    </button>
  </div>
);

// --- Main Component ---

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  charProfile: CharacterProfile;
  setCharProfile: React.Dispatch<React.SetStateAction<CharacterProfile>>;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  notificationConfig: NotificationConfig;
  setNotificationConfig: React.Dispatch<React.SetStateAction<NotificationConfig>>;
  accessibilityConfig: AccessibilityConfig;
  setAccessibilityConfig: React.Dispatch<React.SetStateAction<AccessibilityConfig>>;
  
  // New props for Security
  securityConfig?: SecurityConfig;
  setSecurityConfig?: React.Dispatch<React.SetStateAction<SecurityConfig>>;

  resetToDefaults: () => void;
  onOpenHelp?: () => void;
  theme?: ThemePreset;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  isOpen, 
  onClose, 
  charProfile, 
  setCharProfile, 
  userProfile, 
  setUserProfile,
  notificationConfig,
  setNotificationConfig,
  accessibilityConfig,
  setAccessibilityConfig,
  securityConfig,
  setSecurityConfig,
  resetToDefaults,
  onOpenHelp,
  theme
}) => {
  const [activeTab, setActiveTab] = useState<'character' | 'personality' | 'behavior' | 'user' | 'notifications' | 'security' | 'accessibility' | 'system'>('character');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pinInput, setPinInput] = useState(securityConfig?.pin || '0000');
  const [showPin, setShowPin] = useState(false);

  if (!isOpen) return null;

  const handleCharChange = (field: keyof CharacterProfile, value: any) => {
    setCharProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = (updates: Partial<AvatarConfig>) => {
    setCharProfile(prev => ({
       ...prev,
       avatar: { ...prev.avatar, ...updates }
    }));
  };
  
  const handleFavoriteChange = (key: string, value: string) => {
    setCharProfile(prev => ({
      ...prev,
      favorites: { ...prev.favorites, [key]: value }
    }));
  };

  const applyTemplate = (key: string) => {
    const template = PERSONALITY_TEMPLATES[key];
    if (template) {
      setCharProfile(prev => ({ ...prev, ...template }));
    }
  };

  const handleUserChange = (field: keyof UserProfile, value: string) => {
    setUserProfile(prev => ({ ...prev, [field]: value }));
  };
  
  const handleNotifyChange = (field: keyof NotificationConfig, value: any) => {
    setNotificationConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleAccessChange = (field: keyof AccessibilityConfig, value: any) => {
    setAccessibilityConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSecurityChange = (field: keyof SecurityConfig, value: any) => {
     if (setSecurityConfig) {
        setSecurityConfig(prev => ({ ...prev, [field]: value }));
     }
  };

  const handlePinChange = (val: string) => {
     if (val.length <= 4 && /^\d*$/.test(val)) {
        setPinInput(val);
        handleSecurityChange('pin', val);
     }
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

  const handleSave = () => {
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
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} Settings`}>Brain Settings</h2>
          <div className="flex items-center space-x-2">
             {onOpenHelp && (
                <button 
                  onClick={onOpenHelp}
                  className="p-2 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-full transition-colors"
                  title="Open Help Guide"
                >
                   <HelpCircle size={20} />
                </button>
             )}
             <button 
               onClick={onClose}
               className={`p-2 -mr-2 rounded-full transition-colors ${textSecondary} ${isDark ? 'hover:text-white hover:bg-slate-800' : 'hover:text-black hover:bg-slate-200'}`}>
               <X size={20} />
             </button>
          </div>
        </div>

        {/* Tabs */}
        <div className={`flex border-b overflow-x-auto no-scrollbar ${isDark ? 'border-slate-800 bg-slate-900/50' : 'border-gray-200 bg-gray-50'}`}>
          <TabButton id="character" label="Profile" icon={User} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="personality" label="Persona" icon={Brain} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="behavior" label="Behavior" icon={Zap} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="user" label="You" icon={Smile} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="notifications" label="Notifs" icon={Bell} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="security" label="Security" icon={Shield} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="accessibility" label="Access" icon={Accessibility} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
          <TabButton id="system" label="System" icon={SettingsIcon} activeTab={activeTab} onClick={setActiveTab} theme={theme} />
        </div>

        {/* Scrollable Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'} scrollbar-track-transparent`}>
          
          {/* ... [Previous Tabs Content Omitted for Brevity - They remain unchanged] ... */}
          {activeTab === 'character' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              
              {/* Avatar Section */}
              <section className={`p-4 rounded-2xl border ${cardBg}`}>
                 <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Avatar Appearance</h3>
                 <div className="flex items-center space-x-4">
                    {/* Preview */}
                    <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex items-center justify-center text-3xl shrink-0 border-2 border-slate-300 dark:border-slate-600">
                       {charProfile.avatar.type === 'image' && charProfile.avatar.imageUrl ? (
                          <img src={charProfile.avatar.imageUrl} className="w-full h-full object-cover" />
                       ) : charProfile.avatar.type === 'emoji' || charProfile.avatar.useDynamicMood ? (
                          <span>{charProfile.avatar.emoji || '😊'}</span>
                       ) : (
                          <span className={`${textPrimary} font-bold`}>{charProfile.persona.charAt(0)}</span>
                       )}
                    </div>
                    
                    {/* Controls */}
                    <div className="flex-1 grid grid-cols-3 gap-2">
                       <button 
                          onClick={() => handleAvatarChange({ type: 'initial', useDynamicMood: false })}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs border ${
                             charProfile.avatar.type === 'initial' ? 'bg-indigo-600 border-indigo-500 text-white' : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                          }`}
                       >
                          <Type size={16} className="mb-1" />
                          Initial
                       </button>
                       <button 
                          onClick={() => handleAvatarChange({ type: 'emoji', useDynamicMood: true })}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs border ${
                             charProfile.avatar.type === 'emoji' ? 'bg-indigo-600 border-indigo-500 text-white' : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                          }`}
                       >
                          <Smile size={16} className="mb-1" />
                          Emoji
                       </button>
                       <button 
                          onClick={() => fileInputRef.current?.click()}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl text-xs border ${
                             charProfile.avatar.type === 'image' ? 'bg-indigo-600 border-indigo-500 text-white' : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                          }`}
                       >
                          <ImageIcon size={16} className="mb-1" />
                          Photo
                       </button>
                       <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                    </div>
                 </div>

                 {/* Emoji Picker / Mood Toggle */}
                 {charProfile.avatar.type === 'emoji' && (
                    <div className={`mt-4 pt-4 border-t space-y-3 ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
                       <div className="flex items-center space-x-2">
                           <label className="text-xs text-slate-400">Base Emoji:</label>
                           <input 
                              type="text" 
                              value={charProfile.avatar.emoji || '😊'}
                              onChange={(e) => handleAvatarChange({ emoji: e.target.value })}
                              className={`border rounded-lg px-2 py-1 w-16 text-center focus:outline-none focus:border-indigo-500 ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                              maxLength={2}
                           />
                       </div>
                       <Toggle 
                          label="Expressive Moods" 
                          description="Change face based on emotion (Happy, Sad, Angry, etc.)"
                          checked={charProfile.avatar.useDynamicMood}
                          onChange={(v: boolean) => handleAvatarChange({ useDynamicMood: v })}
                          theme={theme}
                       />
                    </div>
                 )}
              </section>

              <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />

              <InputField label="Persona Name" value={charProfile.persona} onChange={(v: string) => handleCharChange('persona', v)} rows={1} theme={theme} />
              <InputField label="Backstory / Context" value={charProfile.context} onChange={(v: string) => handleCharChange('context', v)} rows={3} theme={theme} />
              <InputField label="Current Mood" value={charProfile.mood} onChange={(v: string) => handleCharChange('mood', v)} rows={1} theme={theme} />
              
              <div className={`pt-6 border-t ${isDark ? 'border-slate-800' : 'border-gray-200'}`}>
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Background Info</h3>
                 <div className="grid grid-cols-2 gap-4">
                    <InputField label="Hometown" icon={MapPin} value={charProfile.hometown} onChange={(v: string) => handleCharChange('hometown', v)} rows={1} theme={theme} />
                    <InputField label="Occupation" icon={Briefcase} value={charProfile.occupation} onChange={(v: string) => handleCharChange('occupation', v)} rows={1} theme={theme} />
                 </div>
                 <InputField label="Hobbies" icon={Sparkles} value={charProfile.hobbies} onChange={(v: string) => handleCharChange('hobbies', v)} rows={2} theme={theme} />
                 
                 <div className="grid grid-cols-2 gap-4 mt-2">
                    <InputField label="Fav Food" icon={Utensils} value={charProfile.favorites?.food} onChange={(v: string) => handleFavoriteChange('food', v)} rows={1} theme={theme} />
                    <InputField label="Fav Music" icon={Music} value={charProfile.favorites?.music} onChange={(v: string) => handleFavoriteChange('music', v)} rows={1} theme={theme} />
                 </div>
              </div>
            </div>
          )}

          {activeTab === 'personality' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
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
                            <div className={`font-semibold text-xs ${isDark ? 'text-slate-200' : 'text-slate-800'} group-hover:text-indigo-500`}>{temp.persona?.split('&')[0]}</div>
                            <div className="text-[10px] text-slate-500 truncate">{temp.mood}</div>
                         </button>
                      ))}
                   </div>
                </div>

                <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />

                {/* Sliders */}
                <div>
                   <Slider 
                      label="Humor Level" 
                      icon={Smile} 
                      value={charProfile.humorLevel} 
                      onChange={(v: number) => handleCharChange('humorLevel', v)}
                      minLabel="Serious" maxLabel="Hilarious"
                      theme={theme}
                   />
                   <Slider 
                      label="Flirt Level" 
                      icon={Heart} 
                      value={charProfile.flirtLevel} 
                      onChange={(v: number) => handleCharChange('flirtLevel', v)}
                      minLabel="Platonic" maxLabel="Romantic"
                      theme={theme}
                   />
                </div>

                <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />

                {/* Selectors */}
                <div className="space-y-4">
                   <Select 
                      label="Voice Style" 
                      value={charProfile.voiceStyle} 
                      options={['Formal', 'Casual', 'Slang', 'Poetic', 'Energetic', 'Soft', 'Professional', 'Cute', 'Rude', 'Deep', 'Raspy', 'Whispery', 'Glitchy']}
                      onChange={(v: string) => handleCharChange('voiceStyle', v)}
                      multi={true}
                      theme={theme}
                   />
                   
                   {/* Traits Grid */}
                   <div className="space-y-2">
                      <label className="text-xs uppercase tracking-wider text-slate-500 font-semibold flex justify-between">
                         Personality Traits <span className="text-[10px] text-indigo-400 normal-case">(Select Multiple)</span>
                      </label>
                      <div className={`h-48 overflow-y-auto border rounded-xl p-3 scrollbar-thin ${isDark ? 'bg-slate-800/50 border-slate-700 scrollbar-thumb-slate-700' : 'bg-white border-gray-200 scrollbar-thumb-slate-300'}`}>
                         <div className="flex flex-wrap gap-2">
                            {TRAITS_LIST.map((trait) => {
                               const isActive = (charProfile.traits || '').includes(trait);
                               return (
                                  <button 
                                    key={trait}
                                    onClick={() => {
                                       const current = charProfile.traits ? charProfile.traits.split(', ').filter(Boolean) : [];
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
                      label="Message Length" 
                      value={charProfile.msgLength} 
                      options={['Short', 'Medium', 'Long', 'Varies']}
                      onChange={(v: string) => handleCharChange('msgLength', v)}
                      theme={theme}
                   />
                </div>
             </div>
          )}

          {activeTab === 'behavior' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl mb-6">
                 <h3 className="text-sm font-bold text-yellow-500 mb-2">Advanced Behavior</h3>
                 <p className="text-xs text-yellow-600/70 dark:text-yellow-200/70">Fine-tune how the AI acts, thinks, and responds to you.</p>
               </div>

               <Slider 
                  label="Response Speed" 
                  icon={Zap} 
                  value={charProfile.responseSpeed} 
                  onChange={(v: number) => handleCharChange('responseSpeed', v)}
                  minLabel="Instant" maxLabel="Realistic Delay"
                  theme={theme}
               />

               <Slider 
                  label="Affection Level" 
                  icon={Heart} 
                  value={charProfile.affectionLevel} 
                  onChange={(v: number) => handleCharChange('affectionLevel', v)}
                  minLabel="Cold" maxLabel="Obsessed"
                  theme={theme}
               />

               <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />

               <Select 
                  label="Humor Style" 
                  value={charProfile.humorStyle} 
                  options={['Dry', 'Silly', 'Sarcastic', 'Wholesome', 'Dark', 'Witty', 'Puns', 'Meme-heavy', 'Self-deprecating']}
                  onChange={(v: string) => handleCharChange('humorStyle', v)}
                  multi={true}
                  theme={theme}
               />

               <Select 
                  label="Intelligence Level" 
                  value={charProfile.intelligence} 
                  options={['Simple', 'Average', 'Smart', 'Genius']}
                  onChange={(v: string) => handleCharChange('intelligence', v)}
                  theme={theme}
               />
               
               <Select 
                  label="Emoji Frequency" 
                  value={charProfile.emojiUsage} 
                  options={['Never', 'Sometimes', 'Often', 'Always']}
                  onChange={(v: string) => handleCharChange('emojiUsage', v)}
                  theme={theme}
               />
            </div>
          )}

          {activeTab === 'user' && (
             <div className="space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className={`p-4 rounded-xl mb-4 ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                  <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Tell the AI about yourself so it can personalize the conversation.</p>
               </div>
              <InputField label="Your Name / Persona" value={userProfile.persona} onChange={(v: string) => handleUserChange('persona', v)} theme={theme} />
              <InputField label="Your Mood" value={userProfile.mood} onChange={(v: string) => handleUserChange('mood', v)} rows={1} theme={theme} />
              <InputField label="Context / Situation" value={userProfile.context} onChange={(v: string) => handleUserChange('context', v)} rows={3} theme={theme} />
            </div>
          )}

          {activeTab === 'notifications' && (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl mb-6">
                 <h3 className="text-sm font-bold text-indigo-500 mb-2">Proactive Messages</h3>
                 <p className="text-xs text-indigo-600/70 dark:text-indigo-200/70">Control when and how your companion reaches out to you.</p>
               </div>

               <Toggle label="Allow Proactive Messages" checked={notificationConfig.proactiveMessages} onChange={(v: boolean) => handleNotifyChange('proactiveMessages', v)} description="Let the AI send message first if you are inactive." theme={theme} />
               <Toggle label="Morning Greeting" checked={notificationConfig.morningGreeting} onChange={(v: boolean) => handleNotifyChange('morningGreeting', v)} description="Receive a good morning message between 8am-10am." theme={theme} />
               <Toggle label="Evening Check-in" checked={notificationConfig.eveningCheckin} onChange={(v: boolean) => handleNotifyChange('eveningCheckin', v)} description="Get asked about your day in the evening." theme={theme} />
               <Toggle label="Reminders" checked={notificationConfig.reminders} onChange={(v: boolean) => handleNotifyChange('reminders', v)} description="Allow the AI to remind you of things." theme={theme} />
             </div>
          )}

          {activeTab === 'security' && securityConfig && (
             <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <Toggle 
                   label="App Lock" 
                   description="Require PIN to access app"
                   checked={securityConfig.isEnabled} 
                   onChange={(v: boolean) => handleSecurityChange('isEnabled', v)}
                   icon={Lock}
                   theme={theme}
                />

                {securityConfig.isEnabled && (
                   <div className={`p-4 rounded-xl border ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-gray-50 border-gray-200'}`}>
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Set Passcode</label>
                      <div className="flex space-x-2">
                         <div className="relative flex-1">
                            <input 
                               type={showPin ? "text" : "password"} 
                               value={pinInput}
                               onChange={(e) => handlePinChange(e.target.value)}
                               placeholder="Enter 4 digits"
                               className={`w-full border rounded-lg px-4 py-3 font-mono text-center tracking-[1em] focus:outline-none focus:border-indigo-500 transition-colors ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                            />
                            <button 
                               onClick={() => setShowPin(!showPin)}
                               className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-500"
                            >
                               {showPin ? <EyeOff size={16}/> : <Eye size={16}/>}
                            </button>
                         </div>
                      </div>
                   </div>
                )}

                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-4 mb-2 ml-1">Advanced Protection</h3>
                
                <Toggle 
                   label="Decoy Mode" 
                   description="Fake calculator lock screen"
                   checked={securityConfig.decoyMode} 
                   onChange={(v: boolean) => handleSecurityChange('decoyMode', v)}
                   icon={Calculator}
                   disabled={!securityConfig.isEnabled}
                   theme={theme}
                />
                
                <Toggle 
                   label="Panic Button" 
                   description="Show lock icon in chat header"
                   checked={securityConfig.panicButton} 
                   onChange={(v: boolean) => handleSecurityChange('panicButton', v)}
                   icon={AlertTriangle}
                   disabled={!securityConfig.isEnabled}
                   theme={theme}
                />

                <Toggle 
                   label="Incognito Mode" 
                   description="Don't save message history"
                   checked={securityConfig.incognito} 
                   onChange={(v: boolean) => handleSecurityChange('incognito', v)}
                   icon={UserX}
                   theme={theme}
                />

                <Toggle 
                   label="Blur Preview" 
                   description="Blur content when switching apps"
                   checked={securityConfig.blurPreview} 
                   onChange={(v: boolean) => handleSecurityChange('blurPreview', v)}
                   icon={EyeOff}
                   disabled={!securityConfig.isEnabled}
                   theme={theme}
                />
             </div>
          )}

          {activeTab === 'accessibility' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {/* Language */}
                <section>
                   <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Languages size={14} /> Language
                   </h3>
                   <div className="grid grid-cols-3 gap-2">
                      {[
                        { code: 'en', name: 'English' }, { code: 'es', name: 'Español' }, { code: 'fr', name: 'Français' },
                        { code: 'de', name: 'Deutsch' }, { code: 'it', name: 'Italiano' }, { code: 'pt', name: 'Português' },
                        { code: 'ja', name: '日本語' }, { code: 'ko', name: '한국어' }, { code: 'zh', name: '中文' },
                        { code: 'ru', name: 'Русский' }, { code: 'hi', name: 'हिन्दी' }, { code: 'ar', name: 'العربية' }
                      ].map((lang) => (
                         <button
                            key={lang.code}
                            onClick={() => handleAccessChange('language', lang.code)}
                            className={`p-2 rounded-lg text-xs font-medium border transition-all ${
                               accessibilityConfig.language === lang.code 
                               ? 'bg-indigo-600 border-indigo-500 text-white shadow' 
                               : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-600 hover:bg-gray-100')
                            }`}
                         >
                            {lang.name}
                         </button>
                      ))}
                   </div>
                </section>

                <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />

                {/* Display Aids */}
                <section className="space-y-3">
                   <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Eye size={14} /> Visual Aids
                   </h3>
                   
                   <Toggle label="Large Text Mode" checked={accessibilityConfig.largeText} onChange={(v: boolean) => handleAccessChange('largeText', v)} description="Increase text size for easier reading." theme={theme} />
                   <Toggle label="High Contrast" checked={accessibilityConfig.highContrast} onChange={(v: boolean) => handleAccessChange('highContrast', v)} description="Use higher contrast colors for better visibility." theme={theme} />
                   <Toggle label="Reduce Motion" checked={accessibilityConfig.reduceMotion} onChange={(v: boolean) => handleAccessChange('reduceMotion', v)} description="Disable animations and particle effects." theme={theme} />
                </section>
             </div>
          )}
          
          {activeTab === 'system' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
               <div className={`p-4 rounded-xl mb-4 ${isDark ? 'bg-slate-800' : 'bg-gray-100'}`}>
                  <h3 className={`text-sm font-bold mb-2 flex items-center gap-2 ${textPrimary}`}>
                     <Key size={16} className="text-indigo-400"/> API Configuration
                  </h3>
                  <p className={`text-xs ${textSecondary} mb-4`}>
                     The API Key is managed securely by the environment.
                  </p>
               </div>

               <div className={`h-px w-full ${isDark ? 'bg-slate-800' : 'bg-gray-200'}`} />
               
               <div className="pt-2">
                  <button 
                    onClick={() => {
                      if(window.confirm("Reset all personality settings?")) {
                        resetToDefaults();
                      }
                    }}
                    className="w-full py-3 rounded-xl border border-red-500/20 text-red-400 hover:bg-red-500/10 flex items-center justify-center space-x-2 transition-colors text-sm font-medium"
                  >
                    <RefreshCw size={16} />
                    <span>Reset Brain to Defaults</span>
                  </button>
               </div>
             </div>
          )}

        </div>

        {/* Footer */}
        <div className={`p-4 border-t backdrop-blur z-10 ${headerBg}`}>
          <button 
            onClick={handleSave}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <Save size={18} />
            <span>Save & Close</span>
          </button>
        </div>
      </div>
    </div>
  );
};