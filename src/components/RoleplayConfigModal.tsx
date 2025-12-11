import React from 'react';
import { X, Clapperboard, MapPin, User, Play, Check } from 'lucide-react';
import { CharacterProfile, RoleplayMode, ThemePreset } from '../types';
import { SCENES, ROLEPLAY_MODES } from '../lib/constants';

interface RoleplayConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  charProfile: CharacterProfile;
  setCharProfile: React.Dispatch<React.SetStateAction<CharacterProfile>>;
  onStartScenario: (prompt: string) => void;
  theme?: ThemePreset;
}

export const RoleplayConfigModal: React.FC<RoleplayConfigModalProps> = ({ 
  isOpen, 
  onClose, 
  charProfile, 
  setCharProfile,
  onStartScenario,
  theme
}) => {
  if (!isOpen) return null;

  const currentScene = charProfile.roleplay.scene;
  const currentMode = charProfile.roleplay.mode;
  const isActive = charProfile.roleplay.isActive;

  const handleToggle = () => {
    setCharProfile(prev => ({
      ...prev,
      roleplay: { ...prev.roleplay, isActive: !prev.roleplay.isActive }
    }));
  };

  const handleSceneSelect = (id: string) => {
    setCharProfile(prev => ({
      ...prev,
      roleplay: { ...prev.roleplay, scene: id, isActive: true }
    }));
  };

  const handleModeSelect = (id: RoleplayMode) => {
    setCharProfile(prev => ({
      ...prev,
      roleplay: { ...prev.roleplay, mode: id, isActive: true }
    }));
  };

  const SCENARIOS = [
    { title: "First Date", desc: "Nervous first meeting", prompt: "*Roleplay Start* Scene: Coffee Shop. We are on our first date. I just arrived. You are sitting at a table." },
    { title: "Comfort", desc: "After a bad day", prompt: "*Roleplay Start* Scene: Bedroom. I had a terrible day and I'm crying. You are comforting me." },
    { title: "Adventure", desc: "Hiking trip", prompt: "*Roleplay Start* Scene: Mountains. We are hiking to the summit. The view is beautiful but the path is dangerous." },
    { title: "Cooking", desc: "Making dinner", prompt: "*Roleplay Start* Scene: Kitchen. We are trying to cook a fancy dinner together but it's getting messy." },
  ];

  // Theme constants
  const isDark = theme?.mode === 'dark';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-gray-200';
  const headerBg = isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-gray-200';
  const textPrimary = isDark ? 'text-slate-100' : 'text-slate-900';
  const textSecondary = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-xl ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <Clapperboard size={20} className="text-purple-400"/>
            Advanced Roleplay
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto p-6 scrollbar-thin ${isDark ? 'scrollbar-thumb-slate-700' : 'scrollbar-thumb-slate-300'} space-y-8`}>
          
          {/* Main Toggle */}
          <div className="flex items-center justify-between p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl">
             <div>
                <h3 className="text-sm font-bold text-purple-400">Roleplay Mode</h3>
                <p className={`text-xs ${isDark ? 'text-purple-200/60' : 'text-purple-600/60'}`}>Immersive acting and scene setting</p>
             </div>
             <button 
               onClick={handleToggle}
               className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                 isActive ? 'bg-purple-600' : 'bg-slate-400'
               }`}
             >
               <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
                 isActive ? 'translate-x-6' : 'translate-x-0'
               }`} />
             </button>
          </div>

          <div className={`space-y-8 transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-50 pointer-events-none'}`}>
             
             {/* Scenes */}
             <section>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                   <MapPin size={14} /> Scene Setting
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                   {SCENES.map(scene => (
                      <button
                         key={scene.id}
                         onClick={() => handleSceneSelect(scene.id)}
                         className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-2 ${
                            currentScene === scene.id 
                            ? 'bg-purple-600/20 border-purple-500 text-purple-400' 
                            : (isDark ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-white border-gray-200 text-slate-500 hover:bg-gray-50')
                         }`}
                      >
                         <span className="text-2xl">{scene.emoji}</span>
                         <span className="text-xs font-medium text-center">{scene.label}</span>
                         {currentScene === scene.id && <div className="absolute top-2 right-2 w-2 h-2 bg-purple-500 rounded-full"></div>}
                      </button>
                   ))}
                </div>
             </section>

             {/* Modes */}
             <section>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                   <User size={14} /> Character Mode
                </h3>
                <div className="space-y-2">
                   {ROLEPLAY_MODES.map(mode => (
                      <button
                         key={mode.id}
                         onClick={() => handleModeSelect(mode.id as RoleplayMode)}
                         className={`w-full p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                            currentMode === mode.id 
                            ? 'bg-purple-600/20 border-purple-500' 
                            : (isDark ? 'bg-slate-800 border-slate-700 hover:bg-slate-700' : 'bg-white border-gray-200 hover:bg-gray-50')
                         }`}
                      >
                         <div>
                            <div className={`text-sm font-bold ${currentMode === mode.id ? 'text-purple-400' : textPrimary}`}>{mode.label}</div>
                            <div className={`text-xs ${textSecondary}`}>{mode.desc}</div>
                         </div>
                         {currentMode === mode.id && <Check size={16} className="text-purple-400" />}
                      </button>
                   ))}
                </div>
             </section>

             {/* Quick Scenarios */}
             <section>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                   <Play size={14} /> Quick Scenarios
                </h3>
                <div className="grid grid-cols-1 gap-2">
                   {SCENARIOS.map((scen, i) => (
                      <button
                         key={i}
                         onClick={() => {
                            setCharProfile(prev => ({ ...prev, roleplay: { ...prev.roleplay, isActive: true } }));
                            onStartScenario(scen.prompt);
                            onClose();
                         }}
                         className={`p-3 border rounded-xl text-left flex items-center justify-between group ${
                             isDark ? 'bg-slate-800 hover:bg-slate-700 border-slate-700' : 'bg-white hover:bg-gray-50 border-gray-200'
                         }`}
                      >
                         <div>
                            <div className={`text-sm font-bold transition-colors group-hover:text-purple-400 ${textPrimary}`}>{scen.title}</div>
                            <div className={`text-xs ${textSecondary}`}>{scen.desc}</div>
                         </div>
                         <Play size={14} className={`${textSecondary} group-hover:text-purple-400`} />
                      </button>
                   ))}
                </div>
             </section>
          </div>

        </div>
      </div>
    </div>
  );
};