import { useState } from 'react';
import { useSetPlayerName, useSetPlayerGender, useSetSelectedCharacter, useAdvanceScene, useSetOnboardingComplete, useMakeChoice } from '../store/gameStore';
import { cn } from '../lib/utils';
import { ArrowRight, Sparkles, User, Target, Venus, Mars, Hash, MessageSquare, Crown, Gem, LayoutDashboard } from 'lucide-react';

type OnboardingStep = 'name_gender' | 'character_preview' | 'intro_choice' | 'loading';

const CHARACTER_PREVIEWS = [
  {
    id: 'dilan' as const,
    title: 'Диллан',
    subtitle: 'Король вечеринок, ирония и хаос',
    icon: '👑',
    flavor: 'Посмотришь на чат через его глаза. Ожидай сюрпризов.',
    color: '#ff6b35',
    lucide: Crown
  },
  {
    id: 'anais' as const,
    title: 'Анаис',
    subtitle: 'Элегантность, скрытый яд и манеры',
    icon: '💎',
    flavor: 'Увидишь игру за масками. Всё не так просто.',
    color: '#4ecdc4',
    lucide: Gem
  },
  {
    id: 'villian' as const,
    title: 'Виллиан',
    subtitle: 'Холодный расчёт, стратег и наблюдатель',
    icon: '♟️',
    flavor: 'Поймёшь правила до первой ставки. Ничего неслучайно.',
    color: '#a855f7',
    lucide: LayoutDashboard
  }
];

export function Onboarding() {
  const [step, setStep] = useState<OnboardingStep>('name_gender');
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('other');
  const [selectedPreview, setSelectedPreview] = useState<'dilan' | 'anais' | 'villian' | null>(null);
  const [introChoice, setIntroChoice] = useState<'accept' | 'decline' | null>(null);

  const setPlayerName = useSetPlayerName();
  const setPlayerGender = useSetPlayerGender();
  const setSelectedCharacter = useSetSelectedCharacter();
  const advanceScene = useAdvanceScene();
  const makeChoice = useMakeChoice();
  const setOnboardingComplete = useSetOnboardingComplete();

  // Handle scene transitions from store (e.g., after makeChoice in character_preview)
  // The UI reacts to currentSceneId changes
  const handleContinue = async () => {
    if (step === 'name_gender') {
      if (name.trim().length < 1) return;
      setPlayerName(name.trim());
      setPlayerGender(gender);
      setStep('character_preview');
    } else if (step === 'character_preview' && selectedPreview) {
      setSelectedCharacter(selectedPreview);
      // Advance to intro scene
      setStep('loading');
      try {
        await advanceScene('intro');
        setStep('intro_choice');
      } catch (err) {
        console.error('[Onboarding] advanceScene to intro failed:', err);
        alert('Ошибка загрузки: ' + (err instanceof Error ? err.message : String(err)));
        setStep('character_preview');
      }
    } else if (step === 'intro_choice' && introChoice) {
      setStep('loading');
      try {
        // makeChoice will be called by ChoiceButtons, but we need to handle the intro choice here
        // The intro scene has choices, so we'll use makeChoice from ChatView logic
        // For now, just advanceScene will handle it if we simulate the choice
        // Actually, the intro scene has choices, so we should use makeChoice
        // But we're in Onboarding, not ChatView. Let's advanceScene with the choice logic
        // We'll handle this by calling advanceScene which will show choices
        // Wait - the intro scene HAS choices, so advanceScene will set pendingChoices
        // We need to handle the choice selection here

        // Actually, let's just advanceScene and let it show the choices
        // But we're in Onboarding component...
        // Better approach: advanceScene to intro, which sets pendingChoices
        // Then we show those choices in the Onboarding UI
        // When user picks, we call makeChoice (need to import it)
        setStep('intro_choice');
      } catch (err) {
        console.error('[Onboarding] intro choice failed:', err);
      }
    }
  };

  // Handle intro choice selection
  const handleIntroChoice = async (choiceId: 'accept' | 'decline') => {
    setIntroChoice(choiceId);
    setStep('loading');
    try {
      await makeChoice(choiceId);
      // After makeChoice, it will advance to next scenes automatically
      // The onboardingComplete will be set when we reach act1_start
      // But we need to set it here since App.tsx checks onboardingComplete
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

  return (
    <div className="flex h-screen flex-col bg-[#0a0a12] bg-radial-gold overflow-hidden">
      {/* Progress indicator */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-[#2a2a44]">
        <div className="flex items-center gap-2">
          {(['name_gender', 'character_preview', 'intro_choice'] as OnboardingStep[]).map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                step === s ? 'bg-gradient-to-br from-[#d4a843] to-[#f0c85a] text-[#0a0a12]' :
                (['name_gender', 'character_preview', 'intro_choice'].indexOf(step) > i) ? 'bg-[#d4a843]/30 text-[#f0c85a]' :
                'bg-[#181828] border border-[#2a2a44] text-[#5a5a7a]'
              )}>
                {(['name_gender', 'character_preview', 'intro_choice'].indexOf(step) > i) ? <ArrowRight className="w-4 h-4" /> : i + 1}
              </div>
              {i < 2 && <div className={cn('w-12 h-0.5', ['name_gender', 'character_preview', 'intro_choice'].indexOf(step) > i ? 'bg-[#d4a843]/30' : 'bg-[#2a2a44]')} />}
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
                {[
                  { value: 'male' as const, label: 'Мужской', icon: <Mars className="w-5 h-5" />, color: '#3b82f6' },
                  { value: 'female' as const, label: 'Женский', icon: <Venus className="w-5 h-5" />, color: '#ec4899' },
                  { value: 'other' as const, label: 'Другой', icon: <Hash className="w-5 h-5" />, color: '#a855f7' }
                ].map(g => (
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

        {/* Step 2: Character Preview */}
        {step === 'character_preview' && (
          <div className="max-w-2xl mx-auto w-full animate-fade-in">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#d4a843]/20 to-[#f0c85a]/20 border border-[#d4a843]/30 flex items-center justify-center">
                <MessageSquare className="w-8 h-8 text-[#d4a843]" />
              </div>
              <h1 className="text-[#e8e8f0] text-2xl font-bold mb-2">С кем поговорить?</h1>
              <p className="text-[#8888a0">В чате уже есть четверо. Кто из них тебе интересен?</p>
              <p className="text-[#5a5a7a] text-sm mt-2">Пока это просто превью — позже выберешь, с кем строить основную линию.</p>
            </div>

            <div className="space-y-3" role="list" aria-label="Выбери персонажа для превью">
              {CHARACTER_PREVIEWS.map((char, index) => (
                <button
                  key={char.id}
                  onClick={() => setSelectedPreview(char.id)}
                  className={cn(
                    'w-full relative p-4 rounded-xl transition-all duration-200',
                    'bg-[#181828] border-2',
                    selectedPreview === char.id
                      ? `border-[${char.color}] bg-[${char.color}]/5 shadow-[0_0_30px_-5px_${char.color}_/_0.2]`
                      : 'border-[#2a2a44] hover:border-[#3a3a5a] hover:bg-[#1e1e30]',
                    'focus:outline-none focus:ring-2'
                  )}
                  role="listitem"
                  aria-selected={selectedPreview === char.id}
                >
                  <div className="flex items-start gap-4">
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center text-2xl', selectedPreview === char.id ? `bg-[${char.color}]/20` : 'bg-[#2a2a44]')}>
                      <char.lucide className={cn('w-6 h-6', selectedPreview === char.id ? `text-[${char.color}]` : 'text-[#5a5a7a]')} />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="flex items-baseline gap-2 mb-1">
                        <h3 className="text-[#e8e8f0] font-semibold">{char.icon} {char.title}</h3>
                        <span className={cn('text-xs font-mono', selectedPreview === char.id ? `text-[${char.color}]` : 'text-[#5a5a7a]')}>#{index + 1}</span>
                      </div>
                      <p className="text-[#8888a0] text-sm mb-2">{char.subtitle}</p>
                      <p className="text-[#5a5a7a] text-xs italic mb-3 line-clamp-2">{char.flavor}</p>
                    </div>
                    {selectedPreview === char.id && (
                      <div className={cn('w-8 h-8 rounded-full flex items-center justify-center', `bg-[${char.color}] text-[#0a0a12]`)}>
                        <Target className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={handleContinue}
              disabled={!selectedPreview}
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
              «Вы были добавлены в чат: <span className="text-[#d4a843] font-semibold">ЗОЛОТАЯ МОЛОДЬ</span>»
              <br /><br />
              Ты моргаешь. Пальцы сами тянутся к экрану. Любопытство сильнее здравого смысла.
            </p>

            <div className="space-y-3" role="list" aria-label="Сделай выбор">
              {[
                { id: 'accept' as const, text: 'Открыть чат и посмотреть, что там', consequence: 'Погрузиться в историю с головой', icon: <MessageSquare className="w-5 h-5" /> },
                { id: 'decline' as const, text: 'Удалить приложение и пойти спать', consequence: 'Конец игры до начала (но можно начать заново)', icon: <ArrowRight className="w-5 h-5 rotate-180" /> }
              ].map(choice => (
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