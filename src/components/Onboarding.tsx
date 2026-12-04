import { useState, useEffect } from 'react';
import { useSetPlayerName, useSetPlayerGender, useSetSelectedChat, useAdvanceScene, useSetOnboardingComplete, useMakeChoice, usePendingChoices, useCurrentSceneId, useGameStore } from '../store/gameStore';
import { cn } from '../lib/utils';
import { ArrowRight, Sparkles, User, Target, Venus, Mars, MessageSquare, Check } from 'lucide-react';
import { CHATS, CHAT_ORDER } from '../data/characters';
import { ChatView } from './ChatView';

type OnboardingStep = 'name_gender' | 'chat_selection' | 'reading_rules' | 'choosing_reaction' | 'loading' | 'done';

const GENDER_OPTIONS = [
  { value: 'male' as const, label: 'Мужской', icon: <Mars className="w-5 h-5" />, color: '#3b82f6' },
  { value: 'female' as const, label: 'Женский', icon: <Venus className="w-5 h-5" />, color: '#ec4899' }
];

function getOnboardingPhase(sceneId: string | null): OnboardingStep {
  if (!sceneId) return 'name_gender';
  if (sceneId === 'name_input') return 'name_gender';
  if (sceneId === 'chat_selection') return 'chat_selection';
  if (sceneId?.endsWith('_context')) return 'reading_rules';
  if (sceneId?.endsWith('_reactions')) return 'choosing_reaction';
  if (sceneId?.endsWith('_act1_start')) return 'done';
  return 'name_gender';
}

// Custom UI for name/gender and chat selection steps
function OnboardingUI({ step, name, setName, gender, setGender, selectedChat, setSelectedChat, handleContinue, handleReactionChoice, pendingChoices, chatCards, isAdvancing }: {
  step: OnboardingStep;
  name: string;
  setName: (v: string) => void;
  gender: 'male' | 'female';
  setGender: (v: 'male' | 'female') => void;
  selectedChat: keyof typeof CHATS | null;
  setSelectedChat: (v: keyof typeof CHATS | null) => void;
  handleContinue: () => void;
  handleReactionChoice: (id: string) => void;
  pendingChoices: { id: string; text: string; consequence?: string }[];
  chatCards: { id: string; name: string; icon: string; color: string; vibe: string; description: string; charIcons: string[]; charNames: string[] }[];
  isAdvancing: boolean;
}) {
  if (step === 'loading' || isAdvancing) {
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

  if (step === 'done') {
    return null;
  }

  return (
    <div className="flex h-screen flex-col bg-[#0a0a12] bg-radial-gold overflow-hidden">
      {/* Progress indicator */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-[#2a2a44]">
        <div className="flex items-center gap-2">
          {(['name_gender', 'chat_selection', 'reading_rules', 'choosing_reaction'] as OnboardingStep[]).map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                step === s ? 'bg-gradient-to-br from-[#d4a843] to-[#f0c85a] text-[#0a0a12]' :
                (['name_gender', 'chat_selection', 'reading_rules', 'choosing_reaction'].indexOf(step) > i) ? 'bg-[#d4a843]/30 text-[#f0c85a]' :
                'bg-[#181828] border border-[#2a2a44] text-[#5a5a7a]'
              )}>
                {(['name_gender', 'chat_selection', 'reading_rules', 'choosing_reaction'].indexOf(step) > i) ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              {i < 3 && <div className={cn('w-12 h-0.5', ['name_gender', 'chat_selection', 'reading_rules', 'choosing_reaction'].indexOf(step) > i ? 'bg-[#d4a843]/30' : 'bg-[#2a2a44]')} />}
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
                    setSelectedChat(chat.id as import('../types/game').ChatId);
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

        {/* Step 3: Reading Rules - show minimal hint, ChatView renders the actual rules */}
        {step === 'reading_rules' && (
          <div className="max-w-md mx-auto w-full text-center animate-fade-in py-20">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#d4a843]/20 to-[#f0c85a]/20 border border-[#d4a843]/30 flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-[#d4a843]" />
            </div>
            <h1 className="text-[#e8e8f0] text-2xl font-bold mb-2">Читай правила чата</h1>
            <p className="text-[#8888a0]">Правила отображаются в чате выше. Нажми «Понял правила. Продолжить →» там.</p>
            <div className="mt-6 flex justify-center gap-1.5">
              {[0, 1, 2].map(i => (
                <div key={i} className="w-2 h-2 rounded-full bg-[#d4a843]/50 animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
              ))}
            </div>
          </div>
        )}

        {/* Step 4: Choosing Reaction - show choices overlay, ChatView renders reactions */}
        {step === 'choosing_reaction' && pendingChoices.length > 0 && (
          <div className="max-w-md mx-auto w-full animate-fade-in">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#d4a843]/20 to-[#f0c85a]/20 border border-[#d4a843]/30 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-[#d4a843]" />
              </div>
              <h1 className="text-[#e8e8f0] text-2xl font-bold mb-2">Они заметили тебя</h1>
              <p className="text-[#8888a0]">Выбери, как отреагируешь:</p>
            </div>

            <div className="space-y-3" role="list" aria-label="Сделай выбор">
              {pendingChoices.map(choice => (
                <button
                  key={choice.id}
                  onClick={() => handleReactionChoice(choice.id)}
                  className={cn(
                    'w-full relative p-4 rounded-xl transition-all duration-200 text-left',
                    'bg-[#181828] border-2 border-[#2a2a44] hover:border-[#3a3a5a] hover:bg-[#1e1e30]',
                    'focus:outline-none focus:ring-2 focus:ring-[#d4a843]/50'
                  )}
                  role="listitem"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-[#2a2a44] flex items-center justify-center text-[#d4a843] flex-shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-[#e8e8f0] font-medium">{choice.text}</p>
                      {choice.consequence && (
                        <p className="text-[#5a5a7a] text-xs italic mt-1">{choice.consequence}</p>
                      )}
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

export function Onboarding() {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [selectedChat, setSelectedChat] = useState<keyof typeof CHATS | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const setPlayerName = useSetPlayerName();
  const setPlayerGender = useSetPlayerGender();
  const setSelectedChatStore = useSetSelectedChat();
  const advanceScene = useAdvanceScene();
  const makeChoice = useMakeChoice();
  const setOnboardingComplete = useSetOnboardingComplete();
  const pendingChoices = usePendingChoices();
  const currentSceneId = useCurrentSceneId();
  const onboardingComplete = useGameStore(s => s.onboardingComplete);

  // Chat cards for selection step
  const chatCards = CHAT_ORDER.map((chatId) => {
    const chat = CHATS[chatId];
    return {
      ...chat,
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

  // Sync step with actual scene
  const [step, setStep] = useState<OnboardingStep>(() => getOnboardingPhase(currentSceneId));

  useEffect(() => {
    const phase = getOnboardingPhase(currentSceneId);
    if (phase !== step && !isAdvancing) {
      setStep(phase);
    }
  }, [currentSceneId, step, isAdvancing]);

  // Check if onboarding should be complete
  useEffect(() => {
    if ((step === 'done' || currentSceneId?.endsWith('_act1_start')) && !onboardingComplete) {
      setOnboardingComplete(true);
    }
  }, [step, currentSceneId, onboardingComplete, setOnboardingComplete]);

  const handleContinue = async () => {
    if (isAdvancing) return;

    if (step === 'name_gender') {
      if (name.trim().length < 1) return;
      setIsAdvancing(true);
      setPlayerName(name.trim());
      setPlayerGender(gender);
      try {
        await advanceScene('chat_selection');
        setStep('chat_selection');
      } catch (err) {
        console.error('[Onboarding] advanceScene to chat_selection failed:', err);
        alert('Ошибка загрузки: ' + (err instanceof Error ? err.message : String(err)));
      } finally {
        setIsAdvancing(false);
      }
    } else if (step === 'chat_selection' && selectedChat) {
      setIsAdvancing(true);
      setSelectedChatStore(selectedChat as import('../types/game').ChatId);
      try {
        const introSceneId = `${selectedChat}_intro`;
        await advanceScene(introSceneId);
        // Scene auto-advances: _intro -> _context
        // Step will sync via useEffect when currentSceneId changes
      } catch (err) {
        console.error('[Onboarding] advanceScene to chat intro failed:', err);
        alert('Ошибка загрузки: ' + (err instanceof Error ? err.message : String(err)));
        setStep('chat_selection');
      } finally {
        setIsAdvancing(false);
      }
    }
  };

  const handleReactionChoice = async (choiceId: string) => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    try {
      await makeChoice(choiceId);
      // makeChoice advances to _act1_start
      // step will sync via useEffect
    } catch (err) {
      console.error('[Onboarding] makeChoice failed:', err);
      alert('Ошибка: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setIsAdvancing(false);
    }
  };

  // For steps 1-2: render custom UI
  // For steps 3-4: render ChatView with overlay UI
  // For step done: render ChatView only

  if (step === 'name_gender' || step === 'chat_selection' || step === 'loading') {
    return (
      <OnboardingUI
        step={step}
        name={name}
        setName={setName}
        gender={gender}
        setGender={setGender}
        selectedChat={selectedChat}
        setSelectedChat={setSelectedChat}
        handleContinue={handleContinue}
        handleReactionChoice={handleReactionChoice}
        pendingChoices={pendingChoices}
        chatCards={chatCards}
        isAdvancing={isAdvancing}
      />
    );
  }

  // For reading_rules, choosing_reaction, done: render ChatView with overlay
  return (
    <>
      <ChatView />
      <OnboardingUI
        step={step}
        name={name}
        setName={setName}
        gender={gender}
        setGender={setGender}
        selectedChat={selectedChat}
        setSelectedChat={setSelectedChat}
        handleContinue={handleContinue}
        handleReactionChoice={handleReactionChoice}
        pendingChoices={pendingChoices}
        chatCards={chatCards}
        isAdvancing={isAdvancing}
      />
    </>
  );
}