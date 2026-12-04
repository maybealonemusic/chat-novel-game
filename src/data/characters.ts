import type { Character, CharacterId } from '../types/game';

export const CHARACTERS: Record<CharacterId, Character> = {
  dilan: {
    id: 'dilan',
    name: 'Диллан',
    displayName: 'Диллан',
    color: '#ff4757',
    avatar: '👑',
    personality: `Аррогантный наследник технологической империи. Родился с золотой ложкой, считает себя центром вселенной. Циничен, саркастичен, не привык слышать "нет". В глубине души боится, что без денег он — никто. Маскирует неуверенность агрессией и насмешками. Одержим статусом и тем, как на него смотрят другие.`,
    speakingStyle: `Короткие, режущие фразы. Много сарказма. Обращается снизводительно. Использует сленг элитных школ. Часто перебивает. Не тратит слов на вежливость.`,
    isPlayer: false,
    isNarrator: false,
    isSystem: false
  },
  anais: {
    id: 'anais',
    name: 'Анаис',
    displayName: 'Анаис',
    color: '#ff6b9d',
    avatar: '💎',
    personality: `Дочь олигарха-медиамагната. Одержима эстетикой, брендами и образом. Манипуляторка от бога — знает, как нажать на кнопки. Выглядит идеально, ведет идеальный инстаграм, но внутри пустота и давление быть "идеальной". Мастер пассивной агрессии и комплиментов с подвохом.`,
    speakingStyle: `Сладкий, мелифлуальный тон. Много эллипсисов и пауз. Комплименты, которые звучат как оскорбления. Говорит метафорами брендов и эстетики. "Милый", "сказательно", "эстетично" — любимые слова.`,
    isPlayer: false,
    isNarrator: false,
    isSystem: false
  },
  villian: {
    id: 'villian',
    name: 'Виллиан',
    displayName: 'Виллиан',
    color: '#4ecdc4',
    avatar: '♟️',
    personality: `Сын политической династии. Умный, расчётливый, играет в долгую. Видит людей как фигуры на доске. Внешне — самый "нормальный", вежливый, дипломированный. Но именно он самый опасен. Хочет власти реальной, а не унаследованной. Собирает компромат на всех.`,
    speakingStyle: `Мягкий, спокойный, измеренный тон. Полные предложения. Никакого сленга. Обращается по именам. Вопросы звучат как заявления. Паузы перед ответом — он считает ходы.`,
    isPlayer: false,
    isNarrator: false,
    isSystem: false
  },
  narrator: {
    id: 'narrator',
    name: 'Рассказчик',
    displayName: '●',
    color: '#7c7cff',
    avatar: '●',
    personality: `Внесюжетный голос. Описывает происходящее, мысли персонажей, атмосферу. Не участвует в диалоге. Знает всё, но выдаёт дозировано. Тон — кинематографичный, атмосферный, слегка детективный.`,
    speakingStyle: `Курсив/скобки. Описательные предложения. Фокус на деталях: жесты, микровыражения, атмосфера, звуки. Переключается между персонажами.`,
    isPlayer: false,
    isNarrator: true,
    isSystem: false
  },
  system: {
    id: 'system',
    name: 'Система',
    displayName: '⚙',
    color: '#ffa502',
    avatar: '⚙',
    personality: `Механические уведомления: вход/выход, ошибки, подсказки интерфейса.`,
    speakingStyle: `Моноширинный шрифт, квадратные скобки, лаконично.`,
    isPlayer: false,
    isNarrator: false,
    isSystem: true
  },
  player: {
    id: 'player',
    name: 'Ты',
    displayName: 'Ты',
    color: '#6ee07c',
    avatar: '👤',
    personality: `Игрок. Простой парень/девушка, случайно попавший в этот чат. Фон определяется в начале.`,
    speakingStyle: `Свободный ввод игрока.`,
    isPlayer: true,
    isNarrator: false,
    isSystem: false
  }
};

export const CHARACTER_ORDER: CharacterId[] = ['dilan', 'anais', 'villian'];

export function getCharacter(id: CharacterId): Character {
  return CHARACTERS[id];
}

export function getCharactersPresent(ids: CharacterId[]): Character[] {
  return ids.map(id => CHARACTERS[id]).filter(Boolean);
}