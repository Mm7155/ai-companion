import React, { useState } from 'react';
import { X, Shield, Lock, EyeOff, Calculator, AlertTriangle, Save, Eye, UserX, Clock } from 'lucide-react';
import { SecurityConfig, ThemePreset } from '../types';

const ToggleItem = ({ label, desc, checked, onClick, icon: Icon, isDark, disabled = false }: { label: string, desc: string, checked: boolean, onClick: () => void, icon: any, isDark: boolean, disabled?: boolean }) => (
  <div className={`flex items-center justify-between p-4 border rounded-xl mb-3 transition-opacity ${disabled ? 'opacity-50 pointer-events-none' : ''} ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-gray-200'}`}>
    <div className="flex items-start space-x-3">
      <div className={`p-2 rounded-lg mt-0.5 ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-gray-100 text-slate-500'}`}>
         <Icon size={18} />
      </div>
      <div>
        <div className={`text-sm font-semibold ${isDark ? 'text-slate-200' : 'text-slate-900'}`}>{label}</div>
        <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
      </div>
    </div>
    <button 
      onClick={onClick}
      disabled={disabled}
      className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${
        checked ? 'bg-indigo-600' : (isDark ? 'bg-slate-600' : 'bg-slate-300')
      }`}
    >
      <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-0'
      }`} />
    </button>
  </div>
);

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SecurityConfig;
  onSave: (config: SecurityConfig) => void;
  theme?: ThemePreset;
}

export const SecurityModal: React.FC<SecurityModalProps> = ({ isOpen, onClose, config, onSave, theme }) => {
  const [localConfig, setLocalConfig] = useState<SecurityConfig>(config);
  const [pinInput, setPinInput] = useState(config.pin);
  const [showPin, setShowPin] = useState(false);

  if (!isOpen) return null;

  const handleToggle = (key: keyof SecurityConfig) => {
    setLocalConfig(prev => ({ ...prev, [key]: !(prev[key] as any) }));
  };

  const handleChange = (key: keyof SecurityConfig, value: any) => {
    setLocalConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    if (localConfig.isEnabled && pinInput.length !== 4) {
      alert("PIN must be 4 digits");
      return;
    }
    onSave({ ...localConfig, pin: pinInput });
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
      
      <div className={`relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-md ${modalBg} sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden border`}>
        
        {/* Header */}
        <div className={`px-6 py-4 border-b flex items-center justify-between backdrop-blur z-10 ${headerBg}`}>
          <h2 className={`text-lg font-bold ${textPrimary} flex items-center gap-2`}>
            <Shield size={20} className="text-indigo-400"/>
            Security & Privacy
          </h2>
          <button onClick={onClose} className={`p-2 -mr-2 rounded-full ${textSecondary} ${isDark ? 'hover:text-white' : 'hover:text-black'}`}>
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-700">
          
          {/* Main Toggle */}
          <div className="mb-6">
             <ToggleItem 
               label="App Lock" 
               desc="Require PIN to access app" 
               checked={localConfig.isEnabled}
               onClick={() => handleToggle('isEnabled')}
               icon={Lock} 
               isDark={isDark}
             />
          </div>

          {/* Conditional Features - Dimmed if disabled */}
          <div className={`space-y-6 animate-in fade-in slide-in-from-bottom-2 ${!localConfig.isEnabled ? 'opacity-50 pointer-events-none filter grayscale' : ''}`}>
            
            {/* PIN Setting */}
            <div className={`p-4 rounded-xl border transition-colors ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-gray-50 border-gray-200'}`}>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Set Passcode</label>
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                      <input 
                        type={showPin ? "text" : "password"} 
                        value={pinInput}
                        onChange={(e) => { if(e.target.value.length <= 4 && /^\d*$/.test(e.target.value)) setPinInput(e.target.value); }}
                        placeholder="Enter 4 digits"
                        disabled={!localConfig.isEnabled}
                        className={`w-full border rounded-lg px-4 py-3 font-mono text-center tracking-[1em] focus:outline-none focus:border-indigo-500 transition-colors ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-gray-200 text-black'}`}
                      />
                      <button 
                        onClick={() => setShowPin(!showPin)}
                        disabled={!localConfig.isEnabled}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-indigo-500"
                      >
                        {showPin ? <EyeOff size={16}/> : <Eye size={16}/>}
                      </button>
                  </div>
                </div>
            </div>

            {/* Advanced Features */}
            <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 ml-1">Advanced Protection</h3>
                
                <ToggleItem 
                  label="Decoy Mode" 
                  desc="Fake calculator lock screen. Type PIN + '=' to unlock." 
                  checked={localConfig.decoyMode}
                  onClick={() => handleToggle('decoyMode')}
                  icon={Calculator} 
                  isDark={isDark}
                  disabled={!localConfig.isEnabled}
                />
                
                <ToggleItem 
                  label="Panic Button" 
                  desc="Show panic icon in header to instantly lock" 
                  checked={localConfig.panicButton}
                  onClick={() => handleToggle('panicButton')}
                  icon={AlertTriangle} 
                  isDark={isDark}
                  disabled={!localConfig.isEnabled}
                />

                <div className={`flex items-center justify-between p-4 border rounded-xl mb-3 ${isDark ? 'bg-slate-800/50 border-slate-700' : 'bg-white border-gray-200'}`}>
                  <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg mt-0.5 ${isDark ? 'bg-slate-800 text-slate-400' : 'bg-gray-100 text-slate-500'}`}><Clock size={18}/></div>
                      <div>
                        <div className={`text-sm font-semibold ${textPrimary}`}>Auto-Lock</div>
                        <div className="text-xs text-slate-500 mt-0.5">Lock after inactivity</div>
                      </div>
                  </div>
                  <select 
                    value={localConfig.autoLockMinutes}
                    onChange={(e) => handleChange('autoLockMinutes', parseInt(e.target.value))}
                    disabled={!localConfig.isEnabled}
                    className={`border rounded-lg px-2 py-1 text-sm focus:outline-none ${isDark ? 'bg-slate-900 border-slate-700 text-white' : 'bg-gray-50 border-gray-200 text-black'}`}
                  >
                      <option value={0}>Never</option>
                      <option value={1}>1 min</option>
                      <option value={5}>5 min</option>
                      <option value={15}>15 min</option>
                      <option value={30}>30 min</option>
                  </select>
                </div>
            </div>

            {/* Privacy */}
            <div>
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 ml-1">Privacy</h3>
                
                <ToggleItem 
                  label="Incognito Mode" 
                  desc="Don't save new messages to history" 
                  checked={localConfig.incognito}
                  onClick={() => handleToggle('incognito')}
                  icon={UserX} 
                  isDark={isDark}
                  disabled={!localConfig.isEnabled}
                />
                
                <ToggleItem 
                  label="Blur Preview" 
                  desc="Blur app content when switching apps" 
                  checked={localConfig.blurPreview}
                  onClick={() => handleToggle('blurPreview')}
                  icon={EyeOff} 
                  isDark={isDark}
                  disabled={!localConfig.isEnabled}
                />
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className={`p-4 border-t backdrop-blur z-10 ${headerBg}`}>
          <button 
            onClick={handleSave}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center space-x-2"
          >
            <Save size={18} />
            <span>Update Security</span>
          </button>
        </div>
      </div>
    </div>
  );
};