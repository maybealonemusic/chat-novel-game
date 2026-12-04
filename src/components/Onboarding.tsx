import { useState } from 'react';
import { useSetPlayerName, useSetPlayerGender, useSetSelectedChat, useAdvanceScene, useSetOnboardingComplete, useMakeChoice } from '../store/gameStore';
import { cn } from '../lib/utils';
import { ArrowRight, Sparkles, User, Target, Venus, Mars, Hash, MessageSquare } from 'lucide-react';
import { CHATS, CHAT_ORDER } from '../data/characters';

type OnboardingStep = 'name_gender' | 'chat_selection' | 'intro_choice' | 'loading';

const GENDER_OPTIONS = [
  { value: 'male' as const, label: 'Мужской', icon: <Mars className="w-5 h-5" />, color: '#3b82f6' },
  { value: 'female' as const, label: 'Женский', icon: <Venus className="w-5 h-5" />, color: '#ec4899' },
  { value: 'other' as const, label: 'Другой', icon: <Hash className="w-5 h-5" />, color: '#a855f7' }
];

const INTRO_CHOICES = [
  { id: 'accept' as const, text: 'Открыть чат и посмотреть, что там', consequence: 'Погрузиться в историю с головой', icon: <MessageSquare className="w-5 h-5" /> },
  { id: 'decline' as const, text: 'Удалить приложение и пойти спать', consequence: 'Конец игры до начала (но можно начать заново)', icon: <ArrowRight className="w-5 h-5 rotate-180" /> }
];

export function Onboarding() {
  const [step, setStep] = useState<OnboardingStep>('name_gender');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('other');
  const [selectedChat, setSelectedChat] = useState<keyof typeof CHATS | null>(null);
  const [introChoice, setIntroChoice] = useState<'accept' | 'decline' | null>(null);

  const setPlayerName = useSetPlayerName();
  const setPlayerGender = useSetPlayerGender();
  const setSelectedChatStore = useSetSelectedChat();
  const advanceScene = useAdvanceScene();
  const makeChoice = useMakeChoice();
  const setOnboardingComplete = useSetOnboardingComplete();

  const handleContinue = async () => {
    if (step === 'name_gender') {
      if (name.trim().length < 1) return;
      setPlayerName(name.trim());
      setPlayerGender(gender);
      setStep('chat_selection');
    } else if (step === 'chat_selection' && selectedChat) {
      setSelectedChatStore(selectedChat);
      setStep('loading');
      try {
        // Advance to the chat-specific intro scene
        const introSceneId = `${selectedChat}_intro`;
        await advanceScene(introSceneId);
        setStep('intro_choice');
      } catch (err) {
        console.error('[Onboarding] advanceScene to chat intro failed:', err);
        alert('Ошибка загрузки: ' + (err instanceof Error ? err.message : String(err)));
        setStep('chat_selection');
      }
    } else if (step === 'intro_choice' && introChoice) {
      setStep('loading');
      try {
        await makeChoice(introChoice);
        setOnboardingComplete(true);
      } catch (err) {
        console.error('[Onboarding] makeChoice failed:', err);
        alert('Ошибка: ' + (err instanceof Error ? err.message : String(err)));
        setStep('intro_choice');
      }
    }
  };

  const handleIntroChoice = async (choiceId: 'accept' | 'decline') => {
    setIntroChoice(choiceId);
    setStep('loading');
    try {
      await makeChoice(choiceId);
      setOnboardingComplete(true);
    } catch (err) {
      console.error('[Onboarding] makeChoice failed:', err);
      alert('Ошибка: ' + (err instanceof Error ? err.message : String(err)));
      setStep('intro_choice');
    }
  };

  // Loading state
  if (step === 'loading') {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0a0a12] bg-radial-gold">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-[#d4a843] to-[#f0c85a] flex items-center justify-center animate-pulse-glow">
            <Sparkles className="w-8 h-8 text-[#0a0a12]" />
          </div>
          <h2 className="text-[#e8e8f0] text-2xl font-semibold mb-2">Подключение к чату...</h2>
          <p className="text-[#8888a0]">Находим твой профиль в базе</p>
          <div className="mt-6 flex justify-center gap-1.5">
            {[0, 1, 2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-[#d4a843]/50 animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Chat cards for selection step
  const chatCards = CHAT_ORDER.map((chatId) => {
    const chat = CHATS[chatId];
    return {
      ...chat,
      // Use specific icons for each character
      charIcons: chat.characterIds.map((cid) => {
        const icons: Record<string, string> = {
          dilan: '👑', anais: '💎', villian: '♟️',
          cap: '🧢', spark: '⚡', glitch: '👻',
          vapor: '🌫️', jitter: '🎰', echo: '🎧'
        };
        return icons[cid] || '❓';
      }),
      charNames: chat.characterIds.map(cid => cid.charAt(0).toUpperCase() + cid.slice(1))
    };
  });

  return (
    <div className="flex h-screen flex-col bg-[#0a0a12] bg-radial-gold overflow-hidden">
      {/* Progress indicator */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-[#2a2a44]">
        <div className="flex items-center gap-2">
          {(['name_gender', 'chat_selection', 'intro_choice'] as OnboardingStep[]).map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                step === s ? 'bg-gradient-to-br from-[#d4a843] to-[#f0c85a] text-[#0a0a12]' :
                (['name_gender', 'chat_selection', 'intro_choice'].indexOf(step) > i) ? 'bg-[#d4a843]/30 text-[#f0c85a]' :
                'bg-[#181828] border border-[#2a2a44] text-[#5a5a7a]'
              )}>
                {(['name_gender', 'chat_selection', 'intro_choice'].indexOf(step) > i) ? <ArrowRight className="w-4 h-4" /> : i + 1}
              </div>
              {i < 2 && <div className={cn('w-12 h-0.5', ['name_gender', 'chat_selection', 'intro_choice'].indexOf(step) > i ? 'bg-[#d4a843]/30' : 'bg-[#2a2a44]')} />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        {/* Step 1: Name + Gender */}
        {step === 'name_gender' && (
          <div className="max-w-md mx-auto w-full text-center animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-[#d4a843]/20 to-[#f0c85a]/20 border border-[#d4a843]/30 flex items-center justify-center">
              <User className="w-10 h-10 text-[#d4a843]" />
            </div>
            <h1 className="text-[#e8e8f0] text-3xl font-bold mb-2">Как к тебе можно обращаться?</h1>
            <p className="text-[#8888a0] mb-8">Это имя увидят в чате. Можно псевдоним.</p>

            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && name.trim().length >= 1 && handleContinue()}
              placeholder="Введи имя..."
              autoFocus
              className="w-full px-6 py-4 rounded-xl bg-[#181828] border border-[#2a2a44] text-[#e8e8f0] placeholder:text-[#5a5a7a] focus:outline-none focus:border-[#d4a843]/50 focus:ring-1 focus:ring-[#d4a843]/30 text-center text-lg"
              maxLength={20}
              aria-label="Твоё имя"
            />

            {/* Gender selection */}
            <div className="mt-6 text-left">
              <p className="text-[#8888a0] text-sm mb-3">Пол (для корректных обращений в чате):</p>
              <div className="flex gap-3" role="radiogroup" aria-label="Выбери пол">
                {GENDER_OPTIONS.map(g => (
                  <button
                    key={g.value}
                    onClick={() => setGender(g.value)}
                    className={cn(
                      'flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                      'bg-[#181828]',
                      gender === g.value
                        ? `border-[${g.color}] bg-[${g.color}]/10 shadow-[0_0_20px_-5px_${g.color}_/_0.3]`
                        : 'border-[#2a2a44] hover:border-[#3a3a5a] hover:bg-[#1e1e30]',
                      'focus:outline-none focus:ring-2'
                    )}
                    role="radio"
                    aria-checked={gender === g.value}
                  >
                    <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', gender === g.value ? `bg-[${g.color}] text-[#0a0a12]` : 'bg-[#2a2a44] text-[#5a5a7a]')}>
                      {g.icon}
                    </div>
                    <span className={cn('text-sm font-medium', gender === g.value ? `text-[${g.color}]` : 'text-[#8888a0]')}>
                      {g.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleContinue}
              disabled={name.trim().length < 1}
              className={cn(
                'mt-8 w-full px-6 py-4 rounded-xl font-semibold text-base transition-all',
                'bg-gradient-to-r from-[#d4a843] to-[#f0c85a] text-[#0a0a12]',
                'hover:shadow-[0_0_30px_-5px_rgb(212_168_67_/_0.5)]',
                'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none'
              )}
            >
              Продолжить <ArrowRight className="inline w-4 h-4 ml-1" />
            </button>
          </div>
        )}

        {/* Step 2: Chat Selection */}
        {step === 'chat_selection' && (
          <div className="max-w-3xl mx-auto w-full animate-fade-in">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#d4a843]/20 to-[#f0c85a]/20 border border-[#d4a843]/30 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-[#d4a843]" />
              </div>
              <h1 className="text-[#e8e8f0] text-2xl font-bold mb-2">Куда попадём?</h1>
              <p className="text-[#8888a0]">В системе три активных чата. Каждый — свой мир, свои правила, свои игроки.</p>
              <p className="text-[#5a5a7a] text-sm mt-2">Выбирай вёрстку. От неё зависит, с кем придётся иметь дело.</p>
            </div>

            <div className="space-y-4" role="list" aria-label="Выбери чат">
              {chatCards.map((chat, index) => (
                <button
                  key={chat.id}
                  onClick={() => {
                    setSelectedChat(chat.id);
                    setSelectedChatStore(chat.id);
                  }}
                  className={cn(
                    'w-full relative p-5 rounded-2xl transition-all duration-300',
                    'bg-[#181828] border-2',
                    selectedChat === chat.id
                      ? `border-[${chat.color}] bg-[${chat.color}]/5 shadow-[0_0_40px_-5px_${chat.color}_/_0.25] ring-2 ring-[${chat.color}]/30`
                      : 'border-[#2a2a44] hover:border-[#3a3a5a] hover:bg-[#1e1e30]',
                    'focus:outline-none focus:ring-2'
                  )}
                  role="listitem"
                  aria-selected={selectedChat === chat.id}
                >
                  <div className="flex items-start gap-4">
                    {/* Chat icon with glow */}
                    <div className={cn('w-16 h-16 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0', `bg-[${chat.color}]/15 border border-[${chat.color}]/30`)}>
                      <span className="text-5xl">{chat.icon}</span>
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="flex items-baseline gap-3 mb-2">
                        <h3 className="text-[#e8e8f0] text-xl font-bold">{chat.icon} {chat.name}</h3>
                        <span className={cn('text-xs font-mono px-2 py-0.5 rounded', `bg-[${chat.color}]/20 text-[${chat.color}]`)}>#{index + 1}</span>
                      </div>
                      <p className="text-[${chat.color}] font-medium text-sm mb-2">{chat.vibe}</p>
                      <p className="text-[#8888a0] text-sm mb-3 line-clamp-2">{chat.description}</p>

                      {/* Character preview chips */}
                      <div className="flex flex-wrap gap-2">
                        {chat.charIcons.map((icon, i) => (
                          <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0a0a12]/50 border border-[#2a2a44] text-[#8888a0] text-xs">
                            <span className="text-base">{icon}</span>
                            <span className="font-medium text-[#a8a8c0]">{chat.charNames[i]}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    {selectedChat === chat.id && (
                      <div className={cn('w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0', `bg-[${chat.color}] text-[#0a0a12]`)}>
                        <Target className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  {/* Selection indicator bar */}
                  {selectedChat === chat.id && (
                    <div className="absolute inset-0 rounded-2xl border-2 border-dashed animate-pulse" style={{ borderColor: chat.color }} />
                  )}
                </button>
              ))}
            </div>

            <button
              onClick={handleContinue}
              disabled={!selectedChat}
              className={cn(
                'mt-8 w-full px-6 py-4 rounded-xl font-semibold text-base transition-all',
                'bg-gradient-to-r from-[#d4a843] to-[#f0c85a] text-[#0a0a12]',
                'hover:shadow-[0_0_30px_-5px_rgb(212_168_67_/_0.5)]',
                'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none'
              )}
            >
              Войти в чат <ArrowRight className="inline w-4 h-4 ml-1" />
            </button>
          </div>
        )}

        {/* Step 3: Intro Choice (Open chat / Delete app) */}
        {step === 'intro_choice' && (
          <div className="max-w-md mx-auto w-full text-center animate-fade-in">
            <div className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-[#d4a843]/20 to-[#f0c85a]/20 border border-[#d4a843]/30 flex items-center justify-center">
              <MessageSquare className="w-10 h-10 text-[#d4a843]" />
            </div>
            <h1 className="text-[#e8e8f0] text-3xl font-bold mb-4">Случайное добавление</h1>
            <p className="text-[#8888a0] mb-8 leading-relaxed">
              Экран телефона светится в темноте комнаты. Уведомление от неизвестного номера — не WhatsApp, не Telegram, а какое-то приложение, которого ты не устанавливал.
              <br /><br />
              «Вы были добавлены в чат: <span className="text-[#d4a843] font-semibold">{selectedChat ? CHATS[selectedChat].name : '???'}</span>»
              <br /><br />
              Ты моргаешь. Пальцы сами тянутся к экрану. Любопытство сильнее здравого смысла.
            </p>

            <div className="space-y-3" role="list" aria-label="Сделай выбор">
              {INTRO_CHOICES.map(choice => (
                <button
                  key={choice.id}
                  onClick={() => handleIntroChoice(choice.id)}
                  className={cn(
                    'w-full relative p-4 rounded-xl transition-all duration-200 text-left',
                    'bg-[#181828] border-2 border-[#2a2a44] hover:border-[#3a3a5a] hover:bg-[#1e1e30]',
                    'focus:outline-none focus:ring-2 focus:ring-[#d4a843]/50'
                  )}
                  role="listitem"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#2a2a44] flex items-center justify-center text-[#d4a843] flex-shrink-0">
                      {choice.icon}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-[#e8e8f0] font-medium">{choice.text}</p>
                      <p className="text-[#5a5a7a] text-xs italic mt-1">{choice.consequence}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}