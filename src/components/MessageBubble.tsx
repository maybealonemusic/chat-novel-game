import type { Message } from '../types/game';
import { cn } from '../lib/utils';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const { characterId, characterName, characterColor, characterAvatar, content, type, isTyping, metadata } = message;

  const isPlayer = characterId === 'player';
  const isNarrator = type === 'narration';
  const isSystem = type === 'system';
  const isInternal = type === 'internal';

  if (isTyping) {
    return (
      <div className={cn('flex items-end gap-2 px-4 py-1', isPlayer && 'justify-end')}>
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ backgroundColor: characterColor }}>
          {characterAvatar}
        </div>
        <div className={cn(
          'max-w-[75%] px-4 py-2 rounded-2xl',
          isPlayer ? 'rounded-br-md bg-gradient-to-r from-[#6ee07c] to-[#4ade80]' : 'rounded-bl-md bg-[#181828] border border-[#2a2a44]'
        )}>
          <div className="flex items-center gap-1.5 text-[#8888a0] text-sm">
            <span className="typing-dot"></span>
            <span className="typing-dot" style={{ animationDelay: '0.1s' }}></span>
            <span className="typing-dot" style={{ animationDelay: '0.2s' }}></span>
          </div>
        </div>
      </div>
    );
  }

  const bubbleStyle = {
    '--char-color': characterColor
  } as React.CSSProperties;

  return (
    <div
      className={cn(
        'flex items-end gap-2 px-4 py-1 animate-slide-up',
        isPlayer && 'justify-end',
        isNarrator && 'justify-center',
        isSystem && 'justify-center'
      )}
      style={bubbleStyle}
    >
      {!isPlayer && !isNarrator && !isSystem && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0" style={{ backgroundColor: characterColor }}>
          {characterAvatar}
        </div>
      )}

      <div className={cn(
        'max-w-[75%] px-4 py-2 rounded-2xl relative',
        isPlayer && 'rounded-br-md bg-gradient-to-r from-[#6ee07c] to-[#4ade80] text-[#0a0a12]',
        !isPlayer && !isNarrator && !isSystem && 'rounded-bl-md bg-[#181828] border border-[#2a2a44]',
        isNarrator && 'rounded-xl bg-transparent border-0 px-2 py-1 max-w-[90%] text-center',
        isSystem && 'rounded-xl bg-transparent border-0 px-3 py-1 max-w-[90%] text-center',
        isInternal && 'rounded-xl bg-[#ff4757]/10 border border-[#ff4757]/30 px-3 py-2 max-w-[80%]'
      )}>
        {isNarrator && (
          <p className="text-[#7c7cff] text-sm italic leading-relaxed whitespace-pre-wrap select-none">
            {content}
          </p>
        )}

        {isSystem && (
          <p className="text-[#ffa502] text-xs font-mono tracking-wider select-none">
            [{content}]
          </p>
        )}

        {!isNarrator && !isSystem && (
          <>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-xs font-semibold" style={{ color: characterColor }}>
                {characterName}
              </span>
              {metadata?.internalThought && (
                <span className="text-xs text-[#8888a0] italic">(в мыслях)</span>
              )}
            </div>
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words select-none">
              {content}
            </p>
          </>
        )}

        {isInternal && (
          <p className="text-[#ff4757]/80 text-sm italic leading-relaxed whitespace-pre-wrap">
            {content}
          </p>
        )}
      </div>

      {isPlayer && (
        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 bg-gradient-to-br from-[#6ee07c] to-[#4ade80]">
          {characterAvatar}
        </div>
      )}
    </div>
  );
}