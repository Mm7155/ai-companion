import React from 'react';
import { ThemeConfig, ThemePreset } from '../types';

interface TypingIndicatorProps {
  themeConfig: ThemeConfig;
  theme: ThemePreset;
  typingName?: string | null;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ themeConfig, theme, typingName }) => {
  const getBubbleShape = () => {
    switch (themeConfig.bubbleStyle) {
      case 'square': return 'rounded-lg';
      case 'cloud': return 'rounded-3xl';
      case 'minimal': return 'rounded-xl';
      case 'round': 
      default:
        return 'rounded-2xl rounded-bl-none';
    }
  };

  const bubbleClasses = themeConfig.bubbleStyle === 'minimal' 
    ? `border border-current bg-transparent ${theme.mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`
    : theme.aiBubbleClass;

  return (
    <div className="flex justify-start w-full mb-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className={`px-4 py-3 flex items-center space-x-3 shadow-sm ${getBubbleShape()} ${bubbleClasses} opacity-90 min-w-[120px]`}>
        <div className="flex space-x-1">
          <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.32s]"></div>
          <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.16s]"></div>
          <div className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></div>
        </div>
        <span className="text-xs font-medium opacity-80 uppercase tracking-wider truncate max-w-[150px]">
          {typingName ? `${typingName} is typing...` : 'Typing...'}
        </span>
      </div>
    </div>
  );
};