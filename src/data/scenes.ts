import type { Scene, Choice } from '../types/game';

export const INITIAL_SCENES: Record<string, Scene> = {
  'intro': {
    id: 'intro',
    title: 'Случайное добавление',
    description: 'Твой телефон вибрирует в 3 часа ночи. Неизвестный чат.',
    charactersPresent: ['narrator', 'system'],
    narration: `Экран телефона светится в темноте комнаты. Уведомление от неизвестного номера — не WhatsApp, не Telegram, а какое-то приложение, которого ты не устанавливал.

«Вы были добавлены в чат: **ЗОЛОТАЯ МОЛОДЁЖЬ**»

Ты моргаешь. Пальцы сами тянутся к экрану. Любопытство сильнее здравого смысла.

Чат открывается. История сообщений загружается...`,
    choices: [
      { id: 'accept', text: 'Открыть чат и посмотреть, что там', consequence: 'Погрузиться в историю с головой' },
      { id: 'decline', text: 'Удалить приложение и пойти спать', consequence: 'Конец игры до начала (но можно начать заново)' }
    ] satisfies Choice[],
    nextSceneId: 'chat_opened'
  },

  'chat_opened': {
    id: 'chat_opened',
    title: 'ЗОЛОТАЯ МОЛОДЁЖЬ',
    description: 'Ты в чате. Они заметили тебя.',
    charactersPresent: ['narrator', 'system', 'dilan', 'anais', 'villian'],
    narration: `Интерфейс минималистичный. Чёрный фон, золотой акцент. Участников — четверо. Ты — пятый.

**Участники:**
👑 Диллан • 💎 Анаис • ♟️ Виллиан • 👤 **Ты (неизвестно)**

Последние сообщения загружаются...`,
    autoAdvance: true,
    nextSceneId: 'first_reactions'
  },

  'first_reactions': {
    id: 'first_reactions',
    title: 'Они заметили тебя',
    description: 'Богатые дети реагируют на незваного гостя.',
    charactersPresent: ['narrator', 'dilan', 'anais', 'villian'],
    narration: `Тишина в чате раскалывается первыми сообщениями. Три пары глаз — реальных, за аватарами — изучают незваного гостя.`,
    messages: [
      { characterId: 'narrator', content: '(Диллан откидывается на спинку кресла. Палец постукивает по экрану телефона. Уголок губ дёргается — это ухмылка или гримаса?)', type: 'narration', delayMs: 500 },
      { characterId: 'dilan', content: 'О, смотрите-ка. Новичок решил заговорить. 😂', type: 'dialogue', delayMs: 1200 },
      { characterId: 'anais', content: 'Диллан, не будь грубым... он просто потерялся. Так, милый? 💎', type: 'dialogue', delayMs: 2000 },
      { characterId: 'villian', content: 'Интересный ход. Прямолинейность или наивность? Время покажет.', type: 'dialogue', delayMs: 2800 }
    ],
    choices: [
      { id: 'introduce_casual', text: '"Эй, ребят. Кажется, я не туда попал. Это чья-то шутка?"', consequence: 'Лёгкая ирония — проверишь их реакцию' },
      { id: 'introduce_confused', text: '"Кто вы такие и почему я тут? Удалите меня."', consequence: 'Прямолинейность — они уважают силу (или нет)' },
      { id: 'introduce_playful', text: '"О, VIP-чат! Где мои шампанское и кавиар? 🥂"', consequence: 'Сыграешь в их игру — может, завоюешь время' },
      { id: 'introduce_suspicious', text: '"Как вы получили мой номер? Это нелегально."', consequence: 'Угроза правовым путем — Виллиан оценит' }
    ] satisfies Choice[],
    nextSceneId: 'background_choice'
  },

  'background_choice': {
    id: 'background_choice',
    title: 'Кто ты на самом деле?',
    description: 'Виллиан хочет узнать твои корни. От этого зависит, как к тебе будут относиться.',
    charactersPresent: ['narrator', 'villian', 'dilan', 'anais'],
    narration: `Виллиан ждёт. Его сообщение висит в чате — простое, но заставляет задуматься.

Диллан и Анаис перестали писать. Они тоже ждут. Твой ответ определит исход этой ночи.

*Выбери свою предысторию — она откроет уникальные диалоги и пути:*`,
    choices: [
      { id: 'bg_student', text: 'Студент на стипендии, живу в общаге, едою доширак', consequence: 'Максимальный контраст. Диллан будет издеваться, Анаис — жалеть, Виллиан — изучать.' },
      { id: 'bg_freelancer', text: 'Фрилансер-дизайнер, зарабатываю сам, арендую комнатку', consequence: 'Независимость. Уважают за самодостаточность, но считают "малым".' },
      { id: 'bg_intern', text: 'Стажёр в крупной корпорации (возможно, в их холдинге)', consequence: 'Опасная близость. Могут узнать правду. Виллиан будет подозревать шпиона.' },
      { id: 'bg_artist', text: 'Художник/музыкант, живу на грани бедности, но есть талант', consequence: 'Анаис захочет "открыть" тебя. Диллан — использовать. Виллиан — инвестировать?' },
      { id: 'bg_mystery', text: 'Не скажу. У каждого есть секреты.', consequence: 'Таинственность. Виллиан увлечётся загадкой. Диллан разозлится. Анаис — интригуется.' }
    ] satisfies Choice[],
    nextSceneId: 'act1_start'
  },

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
  'intro': ['chat_opened'],
  'chat_opened': ['first_reactions'],
  'first_reactions': ['background_choice'],
  'background_choice': ['act1_start']
};