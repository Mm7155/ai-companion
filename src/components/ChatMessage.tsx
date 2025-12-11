import React, { useState, useRef, useEffect } from 'react';
import { Message, ThemeConfig, ThemePreset } from '../types';
import { Play, Pin, Star, Reply, Check, X, Edit2, Copy, RefreshCw, Download, ChevronDown, Quote, FolderPlus, ExternalLink, Trash2, AlertTriangle, MoreHorizontal } from 'lucide-react';
import { toPng } from 'html-to-image';

interface ChatMessageProps {
  message: Message;
  replyToMessage?: Message;
  themeConfig: ThemeConfig;
  theme: ThemePreset;
  senderName?: string; // For group chats
  onReact: (messageId: string, emoji: string) => void;
  onPin: (messageId: string) => void;
  onFavorite: (messageId: string) => void;
  onReply: (message: Message) => void;
  onEdit: (messageId: string, newContent: string) => void;
  onDelete: (messageId: string) => void;
  onRegenerate: (messageId: string) => void;
  onCreateQuote: (message: Message) => void;
  onOrganize: (message: Message) => void;
}

const REACTION_OPTIONS = ['❤️', '😂', '😮', '😢', '😡', '👍'];
const LONG_MESSAGE_THRESHOLD = 500;

export const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  replyToMessage, 
  themeConfig,
  theme,
  senderName,
  onReact, 
  onPin, 
  onFavorite, 
  onReply,
  onEdit,
  onDelete,
  onRegenerate,
  onCreateQuote,
  onOrganize
}) => {
  const isUser = message.role === 'user';
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const [menuPlacement, setMenuPlacement] = useState<'top' | 'bottom'>('top');
  const [isLongPressing, setIsLongPressing] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  
  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(message.content);
  const editInputRef = useRef<HTMLTextAreaElement>(null);

  // Long text state
  const [isExpanded, setIsExpanded] = useState(false);
  const isLongMessage = message.content && message.content.length > LONG_MESSAGE_THRESHOLD;

  const timerRef = useRef<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLDivElement>(null);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.style.height = 'auto';
      editInputRef.current.style.height = `${editInputRef.current.scrollHeight}px`;
      editInputRef.current.focus();
      editInputRef.current.setSelectionRange(editInputRef.current.value.length, editInputRef.current.value.length);
    }
  }, [isEditing]);

  useEffect(() => {
    if (showReactionMenu && messageRef.current) {
      const rect = messageRef.current.getBoundingClientRect();
      if (rect.top < 280) {
        setMenuPlacement('bottom');
      } else {
        setMenuPlacement('top');
      }
    }
  }, [showReactionMenu]);

  const startPress = () => {
    if (isEditing) return;
    setIsLongPressing(true);
    timerRef.current = window.setTimeout(() => {
      setShowReactionMenu(true);
      if (navigator.vibrate) navigator.vibrate(50);
    }, 500);
  };

  const endPress = () => {
    setIsLongPressing(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowReactionMenu(false);
        setCopyFeedback(false);
      }
    };

    if (showReactionMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showReactionMenu]);

  const handleReactionClick = (emoji: string) => {
    onReact(message.id, emoji);
    setShowReactionMenu(false);
  };

  const handleShareAsImage = async () => {
    if (messageRef.current) {
      try {
        setShowReactionMenu(false);
        const dataUrl = await toPng(messageRef.current, { 
          cacheBust: true, 
          pixelRatio: 3,
          style: {
             transform: 'scale(1)',
             margin: '0', 
          }
        });
        const link = document.createElement('a');
        link.download = `chat-message-${message.id}.png`;
        link.href = dataUrl;
        link.click();
      } catch (err) {
        console.error("Could not generate image", err);
      }
    }
  };

  // --- Dynamic Styling Helpers ---
  const getBubbleShape = (isUser: boolean) => {
    switch (themeConfig.bubbleStyle) {
      case 'square': return 'rounded-lg';
      case 'cloud': return 'rounded-3xl';
      case 'minimal': return 'rounded-xl';
      case 'round': 
      default:
        return isUser ? 'rounded-2xl rounded-br-none' : 'rounded-2xl rounded-bl-none';
    }
  };

  const getFontSize = () => {
    switch(themeConfig.fontSize) {
      case 'small': return 'text-xs';
      case 'large': return 'text-lg';
      default: return 'text-[15px]';
    }
  };

  // Determine User Bubble Style
  const userBubbleClasses = theme.userBubbleClasses || '';
  const userBubbleStyle = !theme.userBubbleClasses ? {
    backgroundColor: themeConfig.primaryColor,
    color: '#ffffff'
  } : undefined;

  // Determine AI Bubble Style
  const aiBubbleClasses = themeConfig.bubbleStyle === 'minimal' 
    ? `border border-current bg-transparent ${theme.mode === 'dark' ? 'text-slate-300' : 'text-slate-700'}`
    : theme.aiBubbleClass;

  const hasReactions = message.reactions && Object.keys(message.reactions).length > 0;

  // Rich Text Formatting for Roleplay (*action*, **bold**)
  const formatContent = (text: string) => {
    if (!text) return null;
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    
    return parts.map((part, index) => {
      // Bold
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return <strong key={index} className="font-bold">{part.slice(2, -2)}</strong>;
      }
      // Italic (Roleplay Action)
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return <em key={index} className={`italic ${isUser ? 'opacity-90' : 'opacity-80'}`}>{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  const contentToDisplay = isLongMessage && !isExpanded 
    ? message.content.slice(0, LONG_MESSAGE_THRESHOLD) + "..." 
    : message.content;

  // Menu Theme
  const isDark = theme.mode === 'dark';
  const menuBg = isDark ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200 shadow-xl';
  const menuText = isDark ? 'text-slate-200' : 'text-slate-700';
  const menuHover = isDark ? 'hover:bg-slate-700' : 'hover:bg-gray-100';

  // Render Error State
  if (message.isError) {
     return (
        <div className="flex w-full mb-6 justify-center animate-in fade-in">
           <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-3 flex items-center space-x-3 max-w-[80%]">
              <AlertTriangle className="text-red-500" size={18} />
              <div className="text-sm text-red-400 flex-1">
                 {message.content || "Message failed to send."}
              </div>
              <button 
                 onClick={() => onRegenerate(message.id)} 
                 className="p-1.5 bg-red-500/20 hover:bg-red-500/40 rounded-full text-red-300 transition-colors"
                 title="Retry"
              >
                 <RefreshCw size={14} />
              </button>
           </div>
        </div>
     );
  }

  // Sender Name Color (for group chat contrast)
  const senderColor = isDark ? 'text-indigo-300' : 'text-indigo-600';

  return (
    <div id={`msg-${message.id}`} className={`flex flex-col w-full mb-6 relative group ${isUser ? 'items-end' : 'items-start'}`}>
      
      {/* Sender Name for Group Chats */}
      {senderName && !isUser && (
        <span className={`text-xs ml-3 mb-1 font-semibold opacity-70 ${senderColor}`}>
           {senderName}
        </span>
      )}

      <div className="relative max-w-[85%] sm:max-w-[70%]">
      
      {showReactionMenu && (
        <div 
          ref={menuRef}
          className={`absolute z-30 ${
            menuPlacement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
          } ${isUser ? 'right-0' : 'left-0'} 
            ${menuBg} rounded-2xl border p-2 flex flex-col space-y-1 animate-in zoom-in duration-200 min-w-[180px] max-w-[220px]`}
        >
          {/* Reaction Buttons */}
          <div className={`flex justify-between items-center space-x-1 pb-2 mb-1 border-b ${isDark ? 'border-slate-700' : 'border-gray-200'}`}>
            {REACTION_OPTIONS.map(emoji => (
              <button
                key={emoji}
                onClick={() => handleReactionClick(emoji)}
                className="hover:scale-125 transition-transform p-1.5"
              >
                {emoji}
              </button>
            ))}
          </div>
          
          {/* Action Buttons */}
          <button onClick={() => { onReply(message); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
             <Reply size={14}/> <span>Reply</span>
          </button>
          
          <button onClick={() => { navigator.clipboard.writeText(message.content); setCopyFeedback(true); setTimeout(() => setCopyFeedback(false), 2000); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
             {copyFeedback ? <Check size={14} className="text-green-500"/> : <Copy size={14}/>} <span>{copyFeedback ? 'Copied!' : 'Copy Text'}</span>
          </button>

          {isUser && (
             <button onClick={() => { setIsEditing(true); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
                <Edit2 size={14}/> <span>Edit Message</span>
             </button>
          )}

          {!isUser && (
             <button onClick={() => { onRegenerate(message.id); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
                <RefreshCw size={14}/> <span>Regenerate</span>
             </button>
          )}

          <button onClick={() => { onPin(message.id); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
             <Pin size={14} className={message.isPinned ? 'fill-current' : ''}/> <span>{message.isPinned ? 'Unpin' : 'Pin'}</span>
          </button>

          <button onClick={() => { onFavorite(message.id); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
             <Star size={14} className={message.isFavorite ? 'fill-current text-amber-400' : ''}/> <span>{message.isFavorite ? 'Unfavorite' : 'Favorite'}</span>
          </button>

          <button onClick={() => { onOrganize(message); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
             <FolderPlus size={14}/> <span>Organize</span>
          </button>

          <button onClick={() => { onCreateQuote(message); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
             <Quote size={14}/> <span>Create Quote</span>
          </button>

          <button onClick={handleShareAsImage} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs ${menuText} ${menuHover}`}>
             <Download size={14}/> <span>Save as Image</span>
          </button>
          
          <button onClick={() => { onDelete(message.id); setShowReactionMenu(false); }} className={`flex items-center space-x-2 px-2 py-1.5 rounded-lg text-xs text-red-500 hover:bg-red-500/10`}>
             <Trash2 size={14}/> <span>Delete</span>
          </button>
        </div>
      )}

      {/* Reply Context */}
      {replyToMessage && (
        <div className={`text-xs mb-1 flex items-center space-x-1 opacity-60 ${isUser ? 'justify-end mr-1' : 'ml-1'}`}>
          <Reply size={10} />
          <span className="truncate max-w-[150px]">Replying to: {replyToMessage.content.slice(0, 20)}...</span>
        </div>
      )}

      {/* Main Message Bubble */}
      <div 
        ref={messageRef}
        onMouseDown={startPress}
        onMouseUp={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        onDoubleClick={() => handleReactionClick('❤️')}
        className={`relative px-4 py-3 shadow-sm transition-all select-none
          ${getBubbleShape(isUser)} 
          ${isUser ? userBubbleClasses : aiBubbleClasses}
          ${isLongPressing ? 'scale-95' : 'scale-100'}
        `}
        style={isUser && !theme.userBubbleClasses ? userBubbleStyle : undefined}
      >
        {/* Pinned Indicator */}
        {message.isPinned && (
          <div className="absolute -top-2 -right-2 bg-yellow-400 text-black p-0.5 rounded-full shadow-sm z-10 border border-white">
            <Pin size={10} className="fill-current" />
          </div>
        )}
        
        {/* Favorite Indicator */}
        {message.isFavorite && (
          <div className="absolute -top-2 -left-2 bg-amber-400 text-white p-0.5 rounded-full shadow-sm z-10 border border-white">
            <Star size={10} className="fill-current" />
          </div>
        )}

        {/* Tags Indicator */}
        {message.tags && message.tags.length > 0 && (
          <div className="absolute -bottom-2 -left-1 flex space-x-1">
             {message.tags.map(t => (
                <div key={t} className="bg-indigo-500 text-white text-[8px] px-1 rounded-full shadow-sm border border-white">#{t}</div>
             ))}
          </div>
        )}

        {/* Content Area */}
        <div className={`${getFontSize()} leading-relaxed break-words whitespace-pre-wrap`}>
          {isEditing ? (
             <div className="min-w-[200px]">
                <textarea 
                   ref={editInputRef}
                   value={editValue}
                   onChange={(e) => setEditValue(e.target.value)}
                   className="w-full bg-black/10 text-inherit p-2 rounded-lg resize-none focus:outline-none"
                   onClick={(e) => e.stopPropagation()}
                />
                <div className="flex justify-end space-x-2 mt-2">
                   <button onClick={() => setIsEditing(false)} className="p-1 rounded bg-black/20 hover:bg-black/30"><X size={14}/></button>
                   <button onClick={() => { onEdit(message.id, editValue); setIsEditing(false); }} className="p-1 rounded bg-black/20 hover:bg-black/30"><Check size={14}/></button>
                </div>
             </div>
          ) : (
            <>
               {/* Image Attachments */}
               {message.images && message.images.length > 0 && (
                 <div className="mb-2 space-y-2">
                   {message.images.map((img, idx) => (
                     <img key={idx} src={img} alt="Attachment" className="rounded-lg max-h-60 w-full object-cover" />
                   ))}
                 </div>
               )}
               
               {/* Audio Attachment */}
               {message.audio && (
                  <div className="flex items-center space-x-2 mb-1 bg-black/10 p-2 rounded-lg max-w-[200px]">
                     <div className="p-2 bg-white/20 rounded-full animate-pulse">
                        <Play size={16} className="fill-current" />
                     </div>
                     <div className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                        <div className="h-full w-1/3 bg-white animate-[pulse_1s_ease-in-out_infinite]"></div>
                     </div>
                     <span className="text-xs opacity-80">Voice</span>
                  </div>
               )}

               {/* Text Content */}
               {formatContent(contentToDisplay)}
               
               {/* Grounding / Search Links */}
               {message.groundingChunks && message.groundingChunks.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/10 flex flex-col gap-1">
                     {message.groundingChunks.map((chunk, idx) => (
                        chunk.web ? (
                           <a 
                              key={idx} 
                              href={chunk.web.uri} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-xs flex items-center gap-1 opacity-80 hover:opacity-100 underline decoration-dotted"
                              onClick={(e) => e.stopPropagation()}
                           >
                              <ExternalLink size={10} /> {chunk.web.title}
                           </a>
                        ) : null
                     ))}
                  </div>
               )}

               {/* Read More for Long Text */}
               {isLongMessage && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
                    className="flex items-center text-xs opacity-70 hover:opacity-100 font-bold mt-1"
                  >
                    {isExpanded ? "Show Less" : "Read More"} <ChevronDown size={12} className={`ml-1 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </button>
               )}
            </>
          )}
        </div>

        {/* Footer Meta */}
        <div className="flex items-center justify-end space-x-1.5 mt-1 opacity-60">
          {message.isEdited && <span className="text-[10px]">edited</span>}
          <span className="text-[10px]">{formatTime(message.timestamp)}</span>
          {isUser && (
             <span className="text-[10px]">{message.id.length % 2 === 0 ? '✓✓' : '✓'}</span>
          )}
        </div>
      </div>

      {/* Reactions Display */}
      </div>
      {hasReactions && (
        <div className={`relative -mt-3 z-10 flex space-x-1 ${isUser ? 'mr-2 justify-end' : 'ml-2 justify-start'}`}>
          {Object.entries(message.reactions || {}).map(([emoji, count]) => (
            <div key={emoji} className={`bg-white dark:bg-slate-800 rounded-full px-1.5 py-0.5 text-[10px] shadow border dark:border-slate-700 flex items-center space-x-0.5 animate-in zoom-in`}>
              <span>{emoji}</span>
              {(count as number) > 1 && <span className="font-bold text-slate-500">{count}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};