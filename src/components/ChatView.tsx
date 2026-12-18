import { useEffect, useRef, useCallback, useState } from 'react';
import { useGameStore,
  useMessages,
  usePendingChoices,
  useIsLoading,
  useIsTyping,
  usePlayerInfo,
  useRelationships,
  useResetGame
} from '../store/gameStore';
import { MessageBubble } from './MessageBubble';
import { ChoiceButtons } from './ChoiceButtons';
import { ChatInput } from './ChatInput';
import { X, RefreshCw, AlertTriangle, Download, Upload, Settings, BarChart3, HelpCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { getChatCharacters, CHATS } from '../data/characters';

export function ChatView() {
  const messages = useMessages();
  const pendingChoices = usePendingChoices();
  const isLoading = useIsLoading();
  const isTyping = useIsTyping();
  const resetGame = useResetGame();
  const { name: playerName, background: playerBackground, selectedChatId } = usePlayerInfo();
  const relationships = useRelationships();

  // Get current chat name for header
  const currentChatName = selectedChatId && CHATS[selectedChatId] ? CHATS[selectedChatId].name : 'Выбери чат';

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToTop = useCallback(() => {
    messagesContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleScroll = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const { scrollTop, scrollHeight, clientHeight } = container;
    // Guard against division by zero when content fits in viewport
    if (scrollHeight <= clientHeight) {
      setShowScrollToTop(false);
      setShowScrollToBottom(false);
      return;
    }
    const scrollPercent = scrollTop / (scrollHeight - clientHeight);
    setShowScrollToTop(scrollPercent > 0.1);
    setShowScrollToBottom(scrollPercent < 0.9);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, pendingChoices, scrollToBottom]);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [handleScroll]);

  // Close menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleResetGame = () => {
    setShowResetConfirm(false);
    resetGame();
    setIsMenuOpen(false);
    // Force reload to restart properly
    window.location.reload();
  };

  const handleExportSave = () => {
    const state = useGameStore.getState();
    const saveData = {
      currentSceneId: state.currentSceneId,
      messages: state.messages,
      playerName: state.playerName,
      playerBackground: state.playerBackground,
      discoveredSecrets: state.discoveredSecrets,
      relationshipScores: state.relationshipScores,
      flags: state.flags,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };
    const blob = new Blob([JSON.stringify(saveData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `golden-chat-save-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setIsMenuOpen(false);
  };

  const handleImportSave = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          // Validate required fields
          const requiredFields = ['currentSceneId', 'messages', 'playerName', 'playerBackground', 'selectedChatId', 'relationshipScores', 'flags'];
          if (!requiredFields.every(f => f in data)) {
            alert('Ошибка: неверная структура файла сохранения (отсутствуют обязательные поля)');
            return;
          }
          // Save directly without wrapper (loadFromStorage expects flat GameState)
          localStorage.setItem('golden-chat-save', JSON.stringify(data));
          if (confirm('Сохранение загружено. Перезагрузить игру?')) {
            window.location.reload();
          }
        } catch {
          alert('Ошибка: неверный формат файла сохранения');
        }
      };
      reader.readAsText(file);
    };
    input.click();
    setIsMenuOpen(false);
  };

  const formatRelationship = (score: number) => {
    if (score > 50) return `💚 ${score} (доверие)`;
    if (score > 20) return `💛 ${score} (нейтрально)`;
    if (score > -20) return `🤝 ${score} (неизвестно)`;
    if (score > -50) return `🧡 ${score} (недоверие)`;
    return `❤️‍🔥 ${score} (враг)`;
  };

  // Get characters for current chat (excluding narrator, system, player)
  const chatCharacters = selectedChatId ? getChatCharacters(selectedChatId) : [];

  // Render menu content outside to avoid re-render issues
  const renderMenu = () => {
    if (!isMenuOpen) return null;

    return (
      <div className="absolute right-0 top-full mt-2 w-56 bg-[#12121f] border border-[#2a2a44] rounded-xl shadow-[0_10px_40px_-10px_rgb(0,0,0,0.5)] overflow-hidden z-20 animate-fade-in">
        {/* Player Info */}
        {playerName && (
          <div className="px-4 py-3 border-b border-[#2a2a44] bg-[#0a0a12]/50">
            <p className="text-[#d4a843] font-medium text-sm">{playerName}</p>
            <p className="text-[#8888a0] text-xs mt-0.5">{playerBackground || 'Предыстория не выбрана'}</p>
          </div>
        )}

        {/* Relationships */}
        <div className="px-4 py-3 border-b border-[#2a2a44]">
          <p className="text-[#8888a0] text-xs uppercase tracking-wider mb-2">Отношения</p>
          <div className="space-y-1.5 text-sm">
            {chatCharacters.map((char) => (
              <div key={char.id} className="flex justify-between">
                <span className="text-[#e8e8f0]">{char.displayName}</span>
                <span className="font-mono" style={{ color: char.color }}>
                  {formatRelationship(selectedChatId ? relationships[selectedChatId]?.[char.id] || 0 : 0)}
                </span>
              </div>
            ))}
            {chatCharacters.length === 0 && (
              <p className="text-[#5a5a7a] text-sm italic">Выбери чат, чтобы увидеть отношения</p>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <div className="py-2">
          <button
            onClick={() => setShowResetConfirm(true)}
            className="w-full px-4 py-2.5 flex items-center gap-3 text-[#e8e8f0] hover:bg-[#1a1a2e] transition-colors group"
          >
            <RefreshCw className="w-5 h-5 text-[#d4a843] group-hover:rotate-90 transition-transform" strokeWidth={2} />
            <span>Новая игра</span>
            <AlertTriangle className="w-4 h-4 text-[#c44d4d] ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          <button
            onClick={handleExportSave}
            className="w-full px-4 py-2.5 flex items-center gap-3 text-[#e8e8f0] hover:bg-[#1a1a2e] transition-colors"
          >
            <Download className="w-5 h-5 text-[#6ee07c]" strokeWidth={2} />
            <span>Экспорт сохранения</span>
          </button>

          <button
            onClick={handleImportSave}
            className="w-full px-4 py-2.5 flex items-center gap-3 text-[#e8e8f0] hover:bg-[#1a1a2e] transition-colors"
          >
            <Upload className="w-5 h-5 text-[#6b8fff]" strokeWidth={2} />
            <span>Импорт сохранения</span>
          </button>

          <div className="border-t border-[#2a2a44] my-2" />

          <button
            className="w-full px-4 py-2.5 flex items-center gap-3 text-[#8888a0] hover:bg-[#1a1a2e] hover:text-[#e8e8f0] transition-colors"
          >
            <Settings className="w-5 h-5" strokeWidth={2} />
            <span>Настройки</span>
            <span className="text-xs text-[#555570] ml-auto">Скоро</span>
          </button>

          <button
            className="w-full px-4 py-2.5 flex items-center gap-3 text-[#8888a0] hover:bg-[#1a1a2e] hover:text-[#e8e8f0] transition-colors"
          >
            <BarChart3 className="w-5 h-5" strokeWidth={2} />
            <span>Статистика</span>
            <span className="text-xs text-[#555570] ml-auto">Скоро</span>
          </button>

          <button
            className="w-full px-4 py-2.5 flex items-center gap-3 text-[#8888a0] hover:bg-[#1a1a2e] hover:text-[#e8e8f0] transition-colors"
          >
            <HelpCircle className="w-5 h-5" strokeWidth={2} />
            <span>Помощь</span>
            <span className="text-xs text-[#555570] ml-auto">Скоро</span>
          </button>
        </div>

        <div className="px-4 py-2 border-t border-[#2a2a44]">
          <p className="text-[#555570] text-xs text-center">
            v1.0.0 • PWA Ready
          </p>
        </div>

        {showResetConfirm && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 animate-fade-in">
            <div className="bg-[#181828] border border-[#2a2a44] rounded-xl p-6 w-full max-w-sm mx-4">
              <h3 className="text-[#e8e8f0] font-semibold mb-2">Начать новую игру?</h3>
              <p className="text-[#8888a0] text-sm mb-6">Весь прогресс, история чата и отношения будут безвозвратно удалены.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-2.5 px-4 bg-[#2a2a44] text-[#e8e8f0] rounded-lg hover:bg-[#3a3a5a] transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={handleResetGame}
                  className="flex-1 py-2.5 px-4 bg-[#c44d4d] text-white rounded-lg hover:bg-[#d45d5d] transition-colors"
                >
                  Да, удалить всё
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-[#0a0a12] bg-radial-gold">
      <header className="flex items-center justify-between px-4 py-3 bg-[#0a0a12]/95 backdrop-blur-sm border-b border-[#2a2a44] sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#d4a843] to-[#f0c85a] flex items-center justify-center shadow-[0_0_20px_-5px_rgb(212_168_67_/_0.5)]">
            <span className="text-[#0a0a12] font-bold text-lg">✦</span>
          </div>
          <div>
            <h1 className="text-[#e8e8f0] font-semibold text-base">{currentChatName}</h1>
            <p className="text-[#8888a0] text-xs">Чат • 4 участника • Защищено</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#6ee07c] animate-pulse-glow" title="Онлайн" />
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg hover:bg-[#181828] text-[#8888a0] transition-colors"
              aria-label="Меню"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" strokeWidth={2.5} />
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              )}
            </button>
            {renderMenu()}
          </div>
        </div>
      </header>

      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-1 relative"
        role="log"
        aria-live="polite"
        aria-label="История чата"
      >
        {messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
          />
        ))}

        {pendingChoices.length > 0 && (
          <ChoiceButtons choices={pendingChoices} />
        )}

        {(isLoading || isTyping) && (
          <div className="flex justify-center py-2">
            <div className="flex items-center gap-2 text-[#8888a0] text-sm">
              <div className="typing-indicator typing-wave" aria-hidden="true">
                <span className="dot"></span>
                <span className="dot"></span>
                <span className="dot"></span>
              </div>
              <span>печатает...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
        {/* Scroll to top button */}
        {showScrollToTop && (
          <button
            onClick={scrollToTop}
            className="absolute left-4 top-4 z-10 p-2 rounded-full bg-[#181828] border border-[#2a2a44] text-[#d4a843] hover:bg-[#1e1e30] hover:border-[#d4a843]/50 transition-all shadow-[0_4px_20px_-5px_rgb(0,0,0,0.5)] animate-fade-in"
            aria-label="Прокрутить вверх"
            title="Наверх"
          >
            <ChevronUp className="w-5 h-5" strokeWidth={2.5} />
          </button>
        )}
        {/* Scroll to bottom button */}
        {showScrollToBottom && (
          <button
            onClick={scrollToBottom}
            className="absolute right-4 bottom-4 z-10 p-2 rounded-full bg-[#d4a843] border border-[#d4a843] text-[#0a0a12] hover:bg-[#f0c85a] hover:border-[#f0c85a] transition-all shadow-[0_4px_20px_-5px_rgb(212_168_67_/_0.5)] animate-fade-in"
            aria-label="Прокрутить вниз"
            title="Вниз"
          >
            <ChevronDown className="w-5 h-5" strokeWidth={2.5} />
          </button>
        )}
      </div>

      <div className="border-t border-[#2a2a44] bg-[#0a0a12]/95 backdrop-blur-sm">
        <ChatInput />
      </div>
    </div>
  );
}