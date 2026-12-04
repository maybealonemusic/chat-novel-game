import type { Scene, Choice, ChatId, CharacterId, MessageType } from '../types/game';
import { CHATS } from './characters';

// ============================================
// ОБЩИЕ СЦЕНЫ (до выбора чата)
// ============================================
const commonScenes: Record<string, Scene> = {
  'name_input': {
    id: 'name_input',
    title: 'Начало',
    description: 'Введите имя и выберите пол',
    charactersPresent: ['system'],
    narration: `Добро пожаловать в **СЕКРЕТНЫЕ ЧАТЫ**.

Прежде чем войти, представьтесь.

Как к вам можно обращаться?`,
    choices: [],
    autoAdvance: false,
    nextSceneId: 'chat_selection'
  },

  'chat_selection': {
    id: 'chat_selection',
    title: 'Выбор чата',
    description: 'Куда попадём сегодня?',
    charactersPresent: ['narrator', 'system'],
    narration: `В системе три активных чата. Каждый — свой мир, свои правила, свои игроки.

Выбирай вёрстку. От неё зависит, с кем придётся иметь дело.`,
    choices: [
      { id: 'choose_golden_youth', text: '🏙️ ЗОЛОТАЯ МОЛОДЬ — дети олигархов, власть, интриги', consequence: 'Попадёшь в мир роскоши и козлов' },
      { id: 'choose_street_kids', text: '🌃 ДЕТИ УЛИЦ — crew, братство, адреналин', consequence: 'Станешь частью тусовки с кодексом чести' },
      { id: 'choose_night_shadow', text: '🌙 ТЕНЬ НОЧИ — подполье, профи, тёмные сделки', consequence: 'Войдёшь в игру, где цена ошибки — жизнь' }
    ] satisfies Choice[],
    nextSceneId: 'chat_intro'
  }
};

// ============================================
// ГЕНЕРАТОР СЦЕН ДЛЯ КАЖДОГО ЧАТА
// ============================================
function createChatIntroScene(chatId: ChatId): Scene {
  const chat = CHATS[chatId];

  return {
    id: `${chatId}_intro`,
    title: chat.name,
    description: `Ты в чате ${chat.name}. Они заметили тебя.`,
    charactersPresent: ['narrator', 'system', ...chat.characterIds],
    narration: `Интерфейс минималистичный. Тёмный фон, акцентный цвет — ${chat.color.replace('#', '')}.

**Участники ${chat.name}:**
${chat.characterIds.map(id => `${CHATS[chatId].icon} ${id.charAt(0).toUpperCase() + id.slice(1)}`).join(' • ')} • 👤 **Ты**

История сообщений загружается...`,
    autoAdvance: true,
    nextSceneId: `${chatId}_context`
  };
}

function createChatContextScene(chatId: ChatId): Scene {
  const contexts: Record<ChatId, string> = {
    golden_youth: `**ЗОЛОТАЯ МОЛОДЬ** — это не просто групповой чат.

Это закрытое общество детей олигархов, чиновников и медиа-магнатов. Они не просто общаются — они играют. В влияние, в секреты, в власть. Каждое сообщение — ход. Каждая реакция — сигнал.

Правила неписаные, но все их знают:
— Слабость используют
— Секреты — валюта
— Доверие стоит жизней

Ты здесь случайно. Или нет.

*На экране появляется новое сообщение...*`,

    street_kids: `**ДЕТИ УЛИЦ** — это не просто тусовка.

Это братья по крови, не по рождению. Выросли на одном дворе, прошли через одно — перестрелки, заключенки, предательства, потери. Кодекс простой: свой не бросаешь, чужой не прощаешь, слово — закон.

Здесь не спрашивают "кто ты". Спрашивают "за кого ты". И если ответил не так — лучше удали приложение.

*Телефон вибрирует. Новое сообщение в чате...*`,

    night_shadow: `**ТЕНЬ НОЧИ** — это не чат. Это доска заказов.

Профессионалы. Наёмники. Хакеры. Инфоброкеры. Здесь не болтают — делают дело. Репутация — единственная валюта. Один неверный шаг — и тебя не найдут никогда.

Вейпер устанавливает правила. Джитер взламывает системы. Эхо убирает следы.

Ты попал сюда не случайно. Система не ошибается.

*Зашифрованное сообщение расшифровывается...*`
  };

  return {
    id: `${chatId}_context`,
    title: 'Куда ты попал?',
    description: 'Справка о выбранном чате',
    charactersPresent: ['narrator'],
    narration: contexts[chatId],
    autoAdvance: true,
    nextSceneId: `${chatId}_reactions`
  };
}

function createChatReactionsScene(chatId: ChatId): Scene {
  const chat = CHATS[chatId];
  const chars = chat.characterIds;

  const reactions: Record<ChatId, Array<{ characterId: CharacterId; content: string; type?: MessageType; delayMs: number }>> = {
    golden_youth: [
      { characterId: 'narrator', content: '(Диллан откидывается на спинку кресла. Уголок губ дёргается — ухмылка или гримаса?)', type: 'narration', delayMs: 500 },
      { characterId: 'dilan', content: 'О, смотрите-ка. Новичок прочитал вводную. 😂 Большинство просто уходят в панике.', delayMs: 1200 },
      { characterId: 'anais', content: 'Диллан, не пугай человека с порога... 💎 Добро пожаловать, новичок. Надеюсь, у тебя сильные нервы.', delayMs: 2000 },
      { characterId: 'villian', content: 'Интересно. Обычно удаляют приложение за первую минуту. Ты остался. Наивность или расчёт?', delayMs: 2800 },
      { characterId: 'dilan', content: 'Ставлю на наивность. Но посмотрим, чем светит. Первый ход за тобой, новенький. 👑', delayMs: 3500 }
    ],
    street_kids: [
      { characterId: 'narrator', content: '(Кап откладывает телефон. Глаза не поднимает, но ты чувствуешь — он тебя сканирует целиком.)', type: 'narration', delayMs: 500 },
      { characterId: 'cap', content: 'Новый. Читал правила. Хорошо — значит не дурак. 🧢', delayMs: 1200 },
      { characterId: 'spark', content: 'Ёпт, Кап, не будь такой сухой! 😂 Братан, ты кто вообще? Залет случайный или за кем пришёл? ⚡', delayMs: 2000 },
      { characterId: 'glitch', content: 'IP чистый. Баз данных нет. Чистый лист. 👻', delayMs: 2600 },
      { characterId: 'cap', content: 'Спарк, полегче. Глюк — проверил. Новичок, решай: за фамилию отвечаешь или удаляешься. У нас тут не туристическая экскурсия.', delayMs: 3300 }
    ],
    night_shadow: [
      { characterId: 'narrator', content: '(Тишина. Три аватара — три привидения. Они не спешат. Профессионалы не спешат.)', type: 'narration', delayMs: 600 },
      { characterId: 'vapor', content: 'Новый участник. Прошёл верификацию. Рассматриваю. 🌫️', delayMs: 1400 },
      { characterId: 'jitter', content: 'О-о-о! Свежая кровь! 🎰 Порт 22 открыт, фаервол... ага, прошёл. Неплохо для новичка. 📊💀', delayMs: 2200 },
      { characterId: 'echo', content: '...наблюдаю. 🎧', delayMs: 2800 },
      { characterId: 'vapor', content: 'Правила просты: задача — выполняешь. Вопросы — не задаёшь. Предательство — ликвидация. Принято?', delayMs: 3500 }
    ]
  };

  const choices: Record<ChatId, Choice[]> = {
    golden_youth: [
      { id: 'react_casual', text: '"Эй, ребят. Кажется, я не туда попал. Это чья-то шутка?"', consequence: 'Лёгкая ирония — проверишь их реакцию' },
      { id: 'react_confused', text: '"Кто вы такие и почему я тут? Удалите меня."', consequence: 'Прямолинейность — они уважают силу (или нет)' },
      { id: 'react_playful', text: '"О, VIP-чат! Где мои шампанское и кавиар? 🥂"', consequence: 'Сыграешь в их игру — может, завоюешь время' },
      { id: 'react_suspicious', text: '"Как вы получили мой номер? Это нелегально."', consequence: 'Угроза правовым путем — Виллиан оценит' }
    ],
    street_kids: [
      { id: 'react_respect', text: '"Чётко. Правила понял. За своих — не бросаю."', consequence: 'Уважение Капа — лучший старт' },
      { id: 'react_cocky', text: '"Крутая тусовка. А я думал, тут только позеры сидят."', consequence: 'Спарк оценит дерзость, Кап — нет' },
      { id: 'react_cautious', text: '"Кто вы такие? Зачем мне это? Я просто... попал сюда."', consequence: 'Глюк проверит тебя насквозь' },
      { id: 'react_honest', text: '"Не знаю, как тут попался. Но если есть место — могу быть полезен."', consequence: 'Честность ценится выше всего' }
    ],
    night_shadow: [
      { id: 'react_pro', text: '"Понял. Задача — выполняю. Вопросов нет."', consequence: 'Вейпер кивнет. Профессионал узнаёт своего.' },
      { id: 'react_curious', text: '"А если задача противоречит морали? Есть выбор?"', consequence: 'Джитер усмехнётся, Эхо... просто посмотрит' },
      { id: 'react_hesitant', text: '"Подождите. Я случайно тут. Просто удалите меня."', consequence: 'В этой игре нет кнопки "выход"' },
      { id: 'react_bold', text: '"Цена? Заранее говорю — не работаю за еду. Мои тарифы выше."', consequence: 'Вейпер оценит деловой подход' }
    ]
  };

  return {
    id: `${chatId}_reactions`,
    title: 'Они заметили тебя',
    description: `${chat.name} реагируют на новенького`,
    charactersPresent: ['narrator', ...chars],
    narration: chatId === 'golden_youth'
      ? `Тишина в чате раскалывается. Три пары глаз — реальных, за аватарами — изучают незваного гостя.`
      : chatId === 'street_kids'
      ? `Чат закипает. Кап молчит, Спарк уже тут как тут, Глюк сканирует тебя насквозь.`
      : `Шум вентиляторов. Три тени в сети. Они ждут ответа. Профессионалы не терпят суеты.`,
    messages: reactions[chatId],
    choices: choices[chatId],
    nextSceneId: `${chatId}_act1_start`
  };
}

function createAct1StartScene(chatId: ChatId): Scene {
  const chat = CHATS[chatId];

  const narrations: Record<ChatId, string> = {
    golden_youth: `Виллиан кивает — невидимый жест, но ты чувствуешь: тест пройден. Двери открыты.

Диллан откидывается на спинку кресла. Анаис поправляет несуществующую пряжу на свитере.

Чат ждёт твоего следующего слова.`,

    street_kids: `Кап кивает — коротко, почти незаметно. Но ты знаешь: ты в составе.

Спарк уже пишет что-то новое, Глюк — исчез в логах.

— Добро пожаловать в crew, новенький. Держи телефон на связи. 🧢`,

    night_shadow: `Вейпер откидывается в кресле. Дым сигары (или вейпа) застилает экран.

— Принят. Ожидай задачу. Время — деньги. 🌫️

Джитер уже ищет тебе досье. Эхо... Эхо куда-то ушло.

Чат ждёт.`
  };

  return {
    id: `${chatId}_act1_start`,
    title: `Акт I: ${chat.name}`,
    description: 'Чат открыт. Свободное общение начинается.',
    charactersPresent: ['narrator', ...chat.characterIds],
    narration: narrations[chatId],
    autoAdvance: false,
    nextSceneId: undefined
  };
}

// ============================================
// СБОРКА ВСЕХ СЦЕН
// ============================================
export const INITIAL_SCENES: Record<string, Scene> = {
  ...commonScenes,
  // Golden Youth
  ...{ 'golden_youth_intro': createChatIntroScene('golden_youth') },
  ...{ 'golden_youth_context': createChatContextScene('golden_youth') },
  ...{ 'golden_youth_reactions': createChatReactionsScene('golden_youth') },
  ...{ 'golden_youth_act1_start': createAct1StartScene('golden_youth') },
  // Street Kids
  ...{ 'street_kids_intro': createChatIntroScene('street_kids') },
  ...{ 'street_kids_context': createChatContextScene('street_kids') },
  ...{ 'street_kids_reactions': createChatReactionsScene('street_kids') },
  ...{ 'street_kids_act1_start': createAct1StartScene('street_kids') },
  // Night Shadow
  ...{ 'night_shadow_intro': createChatIntroScene('night_shadow') },
  ...{ 'night_shadow_context': createChatContextScene('night_shadow') },
  ...{ 'night_shadow_reactions': createChatReactionsScene('night_shadow') },
  ...{ 'night_shadow_act1_start': createAct1StartScene('night_shadow') }
};

export function getScene(id: string): Scene | undefined {
  return INITIAL_SCENES[id];
}

export const SCENE_FLOW: Record<string, string[]> = {
  'name_input': ['chat_selection'],
  'chat_selection': ['chat_intro'], // dynamic based on choice
  'golden_youth_intro': ['golden_youth_context'],
  'golden_youth_context': ['golden_youth_reactions'],
  'golden_youth_reactions': ['golden_youth_act1_start'],
  'street_kids_intro': ['street_kids_context'],
  'street_kids_context': ['street_kids_reactions'],
  'street_kids_reactions': ['street_kids_act1_start'],
  'night_shadow_intro': ['night_shadow_context'],
  'night_shadow_context': ['night_shadow_reactions'],
  'night_shadow_reactions': ['night_shadow_act1_start']
};