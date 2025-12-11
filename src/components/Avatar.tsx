
import React from 'react';
import { CharacterProfile, ThemeConfig } from '../types';

interface AvatarProps {
  profile: CharacterProfile;
  themeConfig: ThemeConfig;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  onClick?: (e: React.MouseEvent) => void;
}

export const Avatar: React.FC<AvatarProps> = ({ profile, themeConfig, size = 'md', onClick }) => {
  const { avatar, persona, mood } = profile;

  // Size mapping
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-16 h-16 text-xl',
    xl: 'w-24 h-24 text-3xl'
  };

  // Dynamic Mood Mapper for Emoji Mode
  const getDynamicEmoji = () => {
    if (!avatar.useDynamicMood && avatar.emoji) return avatar.emoji;
    
    const m = mood.toLowerCase();
    
    if (m.includes('happy') || m.includes('excited') || m.includes('great')) return '😊';
    if (m.includes('sad') || m.includes('cry') || m.includes('upset')) return '😢';
    if (m.includes('angry') || m.includes('mad') || m.includes('frustrat')) return '😠';
    if (m.includes('love') || m.includes('affection') || m.includes('flirt')) return '🥰';
    if (m.includes('sleep') || m.includes('tired')) return '😴';
    if (m.includes('think') || m.includes('curious')) return '🤔';
    if (m.includes('cool') || m.includes('chill')) return '😎';
    if (m.includes('shy') || m.includes('nervous')) return '🥺';
    if (m.includes('laugh') || m.includes('funny')) return '🤣';
    if (m.includes('playful')) return '😜';
    if (m.includes('surprise') || m.includes('shock')) return '😮';
    if (m.includes('confused')) return '😵‍💫';
    if (m.includes('sassy')) return '💁‍♀️';
    if (m.includes('bold')) return '😼';
    
    return avatar.emoji || '😊'; // Default
  };

  const content = () => {
    if (avatar.type === 'image' && avatar.imageUrl) {
      return (
        <img 
          src={avatar.imageUrl} 
          alt={persona} 
          className="w-full h-full object-cover"
        />
      );
    }

    if (avatar.type === 'emoji' || avatar.useDynamicMood) {
      return (
        <div className="flex items-center justify-center w-full h-full bg-slate-800 text-2xl animate-in zoom-in">
          {getDynamicEmoji()}
        </div>
      );
    }

    // Default to Initial
    return (
      <div 
        className="w-full h-full flex items-center justify-center font-bold text-white relative overflow-hidden"
        style={{ background: themeConfig.primaryColor }}
      >
        <span className="relative z-10">{persona.charAt(0).toUpperCase()}</span>
        <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent"></div>
      </div>
    );
  };

  return (
    <div 
      onClick={onClick}
      className={`${sizeClasses[size]} rounded-full shadow-lg relative overflow-hidden flex-shrink-0 transition-transform hover:scale-105 active:scale-95 border-2 border-white/10 ${onClick ? 'cursor-pointer' : ''}`}
    >
      {content()}
      
      {/* Mood Indicator Border (if not initial) */}
      {avatar.type !== 'initial' && (
         <div className={`absolute inset-0 rounded-full border-2 ${
            mood.toLowerCase().includes('sad') ? 'border-blue-500/50' :
            mood.toLowerCase().includes('angry') ? 'border-red-500/50' :
            mood.toLowerCase().includes('love') ? 'border-pink-500/50' :
            'border-transparent'
         }`}></div>
      )}
    </div>
  );
};
