import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { Send, Mic, Lock } from 'lucide-react';
import { useIsLoading, useIsTyping, useAddMessage, useSetLoading, usePlayerInfo, useRelationships, useGameStore } from '../store/gameStore';
import { cn } from '../lib/utils';
import { CHATS } from '../data/characters';

export function ChatInput() {
  const [text, setText] = useState('');
  const [height, setHeight] = useState(44);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isLoading = useIsLoading();
  const isTyping = useIsTyping();
  const addMessage = useAddMessage();
  const setLoading = useSetLoading();
  const { background: playerBackground, selectedChatId } = usePlayerInfo();
  const relationshipScores = useRelationships();

  const chatId = selectedChatId;
  const chat = chatId ? CHATS[chatId as keyof typeof CHATS] : null;

  // Строгая валидация: если чат не выбран — блокируем отправку
  const charactersPresent = chat ? ['narrator', ...chat.characterIds] : ['narrator'];

  const canSend = text.trim().length > 0 && !isLoading && !isTyping && !!chatId;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const newHeight = Math.min(textareaRef.current.scrollHeight, 140);
      setHeight(newHeight);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  }, [text]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canSend || !chatId) return;

    const messageText = text.trim();
    setText('');
    setHeight(44);

    // Добавляем сообщение игрока
    addMessage({
      characterId: 'player',
      content: messageText,
      type: 'dialogue'
    });

    setLoading(true);

    try {
      // Получаем СВЕЖИЕ сообщения из store ПОСЛЕ добавления сообщения игрока
      const freshMessages = useGameStore.getState().messages;

      // Cache-busting: add unique request ID to prevent cached responses
      const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

      const response = await fetch('/api/chat-main', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: freshMessages,
          charactersPresent,
          playerBackground,
          relationshipScores: relationshipScores[chatId] || {},
          selectedChatId: chatId,
          sceneContext: `Игрок только что написал: "${messageText}". Это текущее сообщение, на которое нужно отреагировать.`,
          requestId
        })
      });

      const data = await response.json();

      if (data.responses && Array.isArray(data.responses)) {
        // Fire-and-forget: show messages immediately with their own delays
        // No sequential await - all messages start their timers simultaneously
        for (const resp of data.responses) {
          const delay = resp.delayMs || 800;
          setTimeout(() => {
            addMessage({
              characterId: resp.characterId,
              content: resp.content,
              type: resp.type || 'dialogue'
            });
          }, delay);
        }
        // Turn off loading immediately after dispatching all messages
        // The last message's delay determines when typing indicator disappears
        const maxDelay = Math.max(...data.responses.map((r: any) => r.delayMs || 800));
        setTimeout(() => setLoading(false), maxDelay + 200);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Failed to get LLM response:', error);
      addMessage({
        characterId: 'narrator',
        content: '(Связь прервалась. Экран мигает. Сообщение не дошло?)',
        type: 'narration'
      });
      setLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="px-4 pb-4">
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isLoading ? 'Ожидание ответа...' : isTyping ? 'Кто-то печатает...' : 'Напиши сообщение...'}
          disabled={isLoading || isTyping}
          rows={1}
          className={cn(
            'w-full px-4 py-3 pr-12 rounded-xl resize-none',
            'bg-[#181828] border border-[#2a2a44] text-[#e8e8f0] placeholder:text-[#5a5a7a]',
            'focus:outline-none focus:border-[#d4a843]/50 focus:ring-1 focus:ring-[#d4a843]/30',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'text-sm leading-relaxed',
            'font-sans'
          )}
          style={{ height }}
          aria-label="Ввод сообщения"
        />
        <button
          type="submit"
          disabled={!canSend}
          className={cn(
            'absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all duration-200',
            'hover:bg-[#d4a843]/20 hover:text-[#f0c85a]',
            'disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent',
            'text-[#8888a0]'
          )}
          aria-label="Отправить"
        >
          <Send className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </div>

      {!isLoading && !isTyping && (
        <div className="flex items-center justify-between mt-2 px-1 text-xs text-[#5a5a7a]">
          <span className="flex items-center gap-1">
            <Lock className="w-3 h-3" />
            Чат зашифрован. Никто не увидит твои сообщения.
          </span>
          <span className="flex items-center gap-1">
            <Mic className="w-3 h-3" />
            Голосовые скоро
          </span>
        </div>
      )}
    </form>
  );
}