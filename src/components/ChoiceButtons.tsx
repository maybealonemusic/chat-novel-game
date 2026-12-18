import type { Choice } from '../types/game';
import { useMakeChoice } from '../store/gameStore';
import { cn } from '../lib/utils';
import { useState } from 'react';

interface ChoiceButtonsProps {
  choices: Choice[];
  onChoice?: (choiceId: string) => void;
}

export function ChoiceButtons({ choices, onChoice }: ChoiceButtonsProps) {
  const makeChoice = useMakeChoice();
  const [processingChoiceId, setProcessingChoiceId] = useState<string | null>(null);

  console.log('[ChoiceButtons] Rendering, choices:', choices.length, 'makeChoice:', typeof makeChoice);

  const handleClick = (choiceId: string) => {
    // Double-click protection: ignore if already processing a choice
    if (processingChoiceId) {
      console.log('[ChoiceButtons] Ignored click - already processing:', processingChoiceId);
      return;
    }
    console.log('[ChoiceButtons] Clicked choice:', choiceId);
    setProcessingChoiceId(choiceId);
    onChoice?.(choiceId);
    makeChoice(choiceId);
    // Reset after a short delay to allow state to update
    setTimeout(() => setProcessingChoiceId(null), 500);
  };

  if (!choices.length) return null;

  return (
    <div className="flex flex-col gap-2 px-4 pb-4 animate-fade-in" role="list" aria-label="Варианты ответа">
      {choices.map((choice, index) => (
        <button
          type="button"
          key={choice.id}
          onClick={() => handleClick(choice.id)}
          className={cn(
            'group relative px-4 py-3 rounded-xl text-left transition-all duration-200',
            'bg-[#181828] border border-[#2a2a44] hover:border-[#3a3a5a]',
            'hover:bg-[#1e1e30] hover:shadow-[0_0_20px_-5px_rgb(212_168_67_/_0.2)]',
            'focus:outline-none focus:ring-2 focus:ring-[#d4a843]/50',
            'animate-slide-up'
          )}
          style={{ animationDelay: `${index * 80}ms` }}
          role="listitem"
        >
          <div className="flex items-start gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full border border-[#d4a843]/50 flex items-center justify-center text-[#d4a843] text-xs font-medium group-hover:bg-[#d4a843]/10 transition-colors">
              {index + 1}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[#e8e8f0] text-sm leading-relaxed">{choice.text}</p>
              {choice.consequence && (
                <p className="text-[#8888a0] text-xs mt-1 italic line-clamp-1">
                  {choice.consequence}
                </p>
              )}
            </div>
            <span className="flex-shrink-0 text-[#d4a843]/50 group-hover:text-[#d4a843] transition-colors">
              →
            </span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#d4a843]/30 to-transparent origin-left group-hover:scale-x-100 scale-x-0 transition-transform duration-200" />
        </button>
      ))}
    </div>
  );
}