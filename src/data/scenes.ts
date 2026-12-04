import type { Scene, Choice } from '../types/game';

export const INITIAL_SCENES: Record<string, Scene> = {
  // 1. Ввод имени и пола (форма, не сцена с choices)
  'name_input': {
    id: 'name_input',
    title: 'Начало',
    description: 'Введите имя и выберите пол',
    charactersPresent: ['system'],
    narration: `Добро пожаловать в **ЗОЛОТАЯ МОЛОДЁЖЬ**.

Прежде чем войти в чат, представьтесь.

Как к вам можно обращаться?`,
    // Специальная сцена - обрабатывается отдельно через UI форму
    choices: [],
    autoAdvance: false,
    nextSceneId: 'character_preview'
  },

  // 2. Превью: выбор с кем общаться (пока просто превью персонажей)
  'character_preview': {
    id: 'character_preview',
    title: 'С кем поговорить?',
    description: 'Познакомьтесь с участниками чата',
    charactersPresent: ['narrator', 'dilan', 'anais', 'villian'],
    narration: `В чате уже есть четверо. Кто из них вам интересен?

Пока это просто превью — позже вы выберете, с кем строить основную линию.`,
    choices: [
      { id: 'preview_dilan', text: '👑 Диллан — король вечеринок, ирония и хаос', consequence: 'Посмотришь на чат через его глаза' },
      { id: 'preview_anais', text: '💎 Анаис — элегантность, скрытый яд и манеры', consequence: 'Увидишь игру за масками' },
      { id: 'preview_villian', text: '♟️ Виллиан — холодный расчёт, стратег и наблюдатель', consequence: 'Поймёшь правила до первой ставки' }
    ] satisfies Choice[],
    nextSceneId: 'intro'
  },

  // 3. Вступление: Открыть чат / Удалить приложение
  'intro': {
    id: 'intro',
    title: 'Случайное добавление',
    description: 'Твой телефон вибрирует в 3 часа ночи. Неизвестный чат.',
    charactersPresent: ['narrator', 'system'],
    narration: `Экран телефона светится в темноте комнаты. Уведомление от неизвестного номера — не WhatsApp, не Telegram, а какое-то приложение, которого ты не устанавливал.

«Вы были добавлены в чат: **ЗОЛОТАЯ МОЛОДЬ**»

Ты моргаешь. Пальцы сами тянутся к экрану. Любопытство сильнее здравого смысла.`,
    choices: [
      { id: 'accept', text: 'Открыть чат и посмотреть, что там', consequence: 'Погрузиться в историю с головой' },
      { id: 'decline', text: 'Удалить приложение и пойти спать', consequence: 'Конец игры до начала (но можно начать заново)' }
    ] satisfies Choice[],
    nextSceneId: 'chat_opened'
  },

  // 4. Чат открыт - авто-переход к контексту
  'chat_opened': {
    id: 'chat_opened',
    title: 'ЗОЛОТАЯ МОЛОДЬ',
    description: 'Ты в чате. Они заметили тебя.',
    charactersPresent: ['narrator', 'system', 'dilan', 'anais', 'villian'],
    narration: `Интерфейс минималистичный. Чёрный фон, золотой акцент. Участников — четверо. Ты — пятый.

**Участники:**
👑 Диллан • 💎 Анаис • ♟️ Виллиан • 👤 **Ты**

История сообщений загружается...`,
    autoAdvance: true,
    nextSceneId: 'story_context'
  },

  // 5. Контекст/предыстория - куда попал игрок
  'story_context': {
    id: 'story_context',
    title: 'Куда ты попал?',
    description: 'Небольшая справка о чате',
    charactersPresent: ['narrator'],
    narration: `**ЗОЛОТАЯ МОЛОДЬ** — это не просто групповой чат.

Это закрытое общество детей олигархов, чиновников и медиа-магнатов. Они не просто общаются — они играют. В влияние, в секреты, в власть. Каждое сообщение — ход. Каждая реакция — сигнал.

Правила неписаные, но все их знают:
— Слабость используют
— Секреты — валюта
— Доверие стоит жизней

Ты здесь случайно. Или нет.

*На экране появляется новое сообщение...*`,
    autoAdvance: true,
    nextSceneId: 'first_reactions'
  },

  // 6. Первые реакции - персонажи встречают/обсуждают новенького
  'first_reactions': {
    id: 'first_reactions',
    title: 'Они заметили тебя',
    description: 'Богатые дети реагируют на незваного гостя',
    charactersPresent: ['narrator', 'dilan', 'anais', 'villian'],
    narration: `Тишина в чате раскалывается. Три пары глаз — реальных, за аватарами — изучают незваного гостя, который только что прочитал их досье.`,
    messages: [
      { characterId: 'narrator', content: '(Диллан откидывается на спинку кресла. Уголок губ дёргается — ухмылка или гримаса?)', type: 'narration', delayMs: 500 },
      { characterId: 'dilan', content: 'О, смотрите-ка. Новичок прочитал вводную. 😂 Большинство просто уходят в панике.', type: 'dialogue', delayMs: 1200 },
      { characterId: 'anais', content: 'Диллан, не пугай человека с порога... 💎 Добро пожаловать, новичок. Надеюсь, у тебя сильные нервы.', type: 'dialogue', delayMs: 2000 },
      { characterId: 'villian', content: 'Интересно. Обычно удаляют приложение за первую минуту. Ты остался. Наивность или расчёт?', type: 'dialogue', delayMs: 2800 },
      { characterId: 'dilan', content: 'Ставлю на наивность. Но посмотрим, чем светит. Первый ход за тобой, новенький. 👑', type: 'dialogue', delayMs: 3500 }
    ],
    choices: [
      { id: 'react_casual', text: '"Эй, ребят. Кажется, я не туда попал. Это чья-то шутка?"', consequence: 'Лёгкая ирония — проверишь их реакцию' },
      { id: 'react_confused', text: '"Кто вы такие и почему я тут? Удалите меня."', consequence: 'Прямолинейность — они уважают силу (или нет)' },
      { id: 'react_playful', text: '"О, VIP-чат! Где мои шампанское и кавиар? 🥂"', consequence: 'Сыграешь в их игру — может, завоюешь время' },
      { id: 'react_suspicious', text: '"Как вы получили мой номер? Это нелегально."', consequence: 'Угроза правовым путем — Виллиан оценит' }
    ] satisfies Choice[],
    nextSceneId: 'act1_start'
  },

  // 7. Акт 1 - свободное общение, LLM берет на себя
  'act1_start': {
    id: 'act1_start',
    title: 'Акт I: Первые шаги',
    description: 'Чат открыт. Свободное общение начинается.',
    charactersPresent: ['narrator', 'dilan', 'anais', 'villian'],
    narration: `Виллиан кивает — невидимый жест, но ты чувствуешь: тест пройден. Двери открыты.

Диллан откидывается на спинку кресла. Анаис поправляет несуществующую пряжу на свитере.

Чат ждёт твоего следующего слова.`,
    autoAdvance: false,
    nextSceneId: undefined
  }
};

export function getScene(id: string): Scene | undefined {
  return INITIAL_SCENES[id];
}

export const SCENE_FLOW: Record<string, string[]> = {
  'name_input': ['character_preview'],
  'character_preview': ['intro'],
  'intro': ['chat_opened'],
  'chat_opened': ['story_context'],
  'story_context': ['first_reactions'],
  'first_reactions': ['act1_start']
};