import { useState } from 'react';
import { useSetPlayerInfo, useAdvanceScene, useSetOnboardingComplete } from '../store/gameStore';
import { cn } from '../lib/utils';
import { ArrowRight, Sparkles, User, Target } from 'lucide-react';

type OnboardingStep = 'name' | 'background' | 'loading';

const BACKGROUNDS = [
  {
    id: 'student',
    title: 'Студент на стипендии',
    subtitle: 'Общага, доширак, бесплатное обучение',
    icon: '🎓',
    flavor: 'Максимальный контраст. Диллан будет издеваться, Анаис — жалеть, Виллиан — изучать.',
    stats: { danger: 90, opportunity: 70, romance: 40 }
  },
  {
    id: 'freelancer',
    title: 'Фрилансер-дизайнер',
    subtitle: 'Работаешь сам на себя, снимаешь комнатку',
    icon: '🎨',
    flavor: 'Независимость. Уважают за самодостаточность, но считают "малым".',
    stats: { danger: 50, opportunity: 80, romance: 60 }
  },
  {
    id: 'intern',
    title: 'Стажёр в корпорации',
    subtitle: 'Возможно, в их холдинге. Опасная близость.',
    icon: '💼',
    flavor: 'Могут узнать правду. Виллиан будет подозревать шпиона.',
    stats: { danger: 80, opportunity: 90, romance: 30 }
  },
  {
    id: 'artist',
    title: 'Художник/Музыкант',
    subtitle: 'Талант есть, денег нет. Грани бедности.',
    icon: '🎵',
    flavor: 'Анаис захочет "открыть" тебя. Диллан — использовать. Виллиан — инвестировать?',
    stats: { danger: 60, opportunity: 85, romance: 80 }
  },
  {
    id: 'mystery',
    title: 'Тайна за семью печатями',
    subtitle: 'Не скажешь. У каждого есть секреты.',
    icon: '🎭',
    flavor: 'Таинственность. Виллиан увлечётся загадкой. Диллан разозлится. Анаис — интригуется.',
    stats: { danger: 70, opportunity: 95, romance: 70 }
  }
];

export function Onboarding() {
  const [selectedBg, setSelectedBg] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [step, setStep] = useState<OnboardingStep>('name');
  const setPlayerInfo = useSetPlayerInfo();
  const advanceScene = useAdvanceScene();
  const setOnboardingComplete = useSetOnboardingComplete();

  const handleContinue = () => {
    if (step === 'name') {
      if (name.trim().length < 1) return;
      setStep('background');
    } else if (step === 'background' && selectedBg) {
      const bg = BACKGROUNDS.find(b => b.id === selectedBg);
      setPlayerInfo(name.trim(), bg?.subtitle || '');
      setStep('loading');
      // Wait for advanceScene to add at least the narration message before completing onboarding
      advanceScene('intro')
        .then(() => {
          console.log('[Onboarding] advanceScene completed, setting onboardingComplete=true');
          setOnboardingComplete(true);
        })
        .catch((err: unknown) => {
          const message = err instanceof Error ? err.message : String(err);
          console.error('[Onboarding] advanceScene FAILED:', err);
          alert('Ошибка загрузки сцены: ' + message);
          setStep('background'); // Go back to background selection
        });
    }
  };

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
      <div className="px-6 py-4 flex items-center justify-between border-b border-[#2a2a44]">
        <div className="flex items-center gap-2">
          {['name', 'background'].map((s, i) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all',
                step === s ? 'bg-gradient-to-br from-[#d4a843] to-[#f0c85a] text-[#0a0a12]' :
                (step === 'background' && s === 'name') ? 'bg-[#d4a843]/30 text-[#f0c85a]' :
                'bg-[#181828] border border-[#2a2a44] text-[#5a5a7a]'
              )}>
                {step === 'background' && s === 'name' ? <ArrowRight className="w-4 h-4" /> : i + 1}
              </div>
              {i < 1 && <div className={cn('w-12 h-0.5', step === 'background' ? 'bg-[#d4a843]/30' : 'bg-[#2a2a44]')} />}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        {step === 'name' && (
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
              onKeyDown={e => e.key === 'Enter' && handleContinue()}
              placeholder="Введи имя..."
              autoFocus
              className="w-full px-6 py-4 rounded-xl bg-[#181828] border border-[#2a2a44] text-[#e8e8f0] placeholder:text-[#5a5a7a] focus:outline-none focus:border-[#d4a843]/50 focus:ring-1 focus:ring-[#d4a843]/30 text-center text-lg"
              maxLength={20}
              aria-label="Твоё имя"
            />
            <button
              onClick={handleContinue}
              disabled={name.trim().length < 1}
              className={cn(
                'mt-6 w-full px-6 py-4 rounded-xl font-semibold text-base transition-all',
                'bg-gradient-to-r from-[#d4a843] to-[#f0c85a] text-[#0a0a12]',
                'hover:shadow-[0_0_30px_-5px_rgb(212_168_67_/_0.5)]',
                'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none'
              )}
            >
              Продолжить <ArrowRight className="inline w-4 h-4 ml-1" />
            </button>
          </div>
        )}

        {step === 'background' && (
          <div className="max-w-2xl mx-auto w-full animate-fade-in">
            <div className="text-center mb-8">
              <h1 className="text-[#e8e8f0] text-2xl font-bold mb-2">Кто ты на самом деле?</h1>
              <p className="text-[#8888a0]">Виллиан ждёт ответа. Твой выбор определит, как к тебе будут относиться.</p>
            </div>

            <div className="space-y-3" role="list" aria-label="Выбери предысторию">
              {BACKGROUNDS.map((bg, index) => (
                <button
                  key={bg.id}
                  onClick={() => setSelectedBg(bg.id)}
                  className={cn(
                    'w-full relative p-4 rounded-xl transition-all duration-200',
                    'bg-[#181828] border-2',
                    selectedBg === bg.id
                      ? 'border-[#d4a843] bg-[#d4a843]/5 shadow-[0_0_30px_-5px_rgb(212_168_67_/_0.2)]'
                      : 'border-[#2a2a44] hover:border-[#3a3a5a] hover:bg-[#1e1e30]',
                    'focus:outline-none focus:ring-2 focus:ring-[#d4a843]/50'
                  )}
                  role="listitem"
                  aria-selected={selectedBg === bg.id}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">{bg.icon}</span>
                    <div className="flex-1 text-left">
                      <div className="flex items-baseline gap-2 mb-1">
                        <h3 className="text-[#e8e8f0] font-semibold">{bg.title}</h3>
                        <span className="text-[#d4a843]/70 text-xs font-mono">#{index + 1}</span>
                      </div>
                      <p className="text-[#8888a0] text-sm mb-2">{bg.subtitle}</p>
                      <p className="text-[#5a5a7a] text-xs italic mb-3 line-clamp-2">{bg.flavor}</p>
                      <div className="flex items-center gap-4 text-xs">
                        <StatBar label="Опасность" value={bg.stats.danger} color="#ff4757" />
                        <StatBar label="Шанс" value={bg.stats.opportunity} color="#4ecdc4" />
                        <StatBar label="Романтика" value={bg.stats.romance} color="#ff6b9d" />
                      </div>
                    </div>
                    {selectedBg === bg.id && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#d4a843] to-[#f0c85a] flex items-center justify-center">
                        <Target className="w-5 h-5 text-[#0a0a12]" />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={handleContinue}
              disabled={!selectedBg}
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
      </div>
    </div>
  );
}

function StatBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="flex flex-col items-center gap-1" title={`${label}: ${value}%`}>
      <div className="relative w-16 h-2 rounded bg-[#2a2a44] overflow-hidden">
        <div
          className="h-full rounded transition-all duration-500"
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
      <span className="text-[#5a5a7a]">{label}</span>
    </div>
  );
}