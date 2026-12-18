import type { Scene, Choice, ChatId } from '../types/game';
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
      { id: 'choose_golden_youth', text: '🏙️ ЗОЛОТАЯ МОЛОДЕЖЬ — дети олигархов, власть, интриги', consequence: 'Попадёшь в мир роскоши и козлов', leadsTo: 'golden_youth_intro' },
      { id: 'choose_street_kids', text: '🌃 ДЕТИ УЛИЦ — crew, братство, адреналин', consequence: 'Станешь частью тусовки с кодексом чести', leadsTo: 'street_kids_intro' },
      { id: 'choose_night_shadow', text: '🌙 ТЕНЬ НОЧИ — подполье, профи, тёмные сделки', consequence: 'Войдёшь в игру, где цена ошибки — жизнь', leadsTo: 'night_shadow_intro' }
    ] satisfies Choice[]
    // No nextSceneId - navigation handled by choice leadsTo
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
    narration: `Ты вошёл в чат. Они уже смотрят.`,
    autoAdvance: true,
    nextSceneId: `${chatId}_context`
  };
}

function createChatContextScene(chatId: ChatId): Scene {
  const contexts: Record<ChatId, string> = {
    golden_youth: `**ЗОЛОТАЯ МОЛОДЕЖЬ** — закрытый чат детей элиты.

Ты попал туда, куда не должен был. Дети олигархов, сенаторов, медиа-магнатов. Они не общаются — они играют. В влияние. В секреты. В власть. Каждое слово — ход. Каждая пауза — сигнал.

Они не знают, кто ты. И пока не узнают — ты жив.

Диллан — наследник IT-империи. Ценит силу, презирает слабость. Анаис — дочь медиамагната. Мастер манипуляций в идеальной обёртке. Виллиан — сын политической династии. Видит в людях фигуры на доске.

Ты — новичок. Случайность. Или пешка. Выживи первый ход — и, может, станешь игроком.`,
    street_kids: `**ДЕТИ УЛИЦ** — это не тусовка. Это семья по выбору.

Кап — лидер. Спокоен, как ночь до бури. Спарк — молния, живущая "здесь и сейчас". Глюк — призрак в проводах, видящий всё.

Они выросли на одном дворе. Прошли перестрелки, зоны, предательства. Кодекс: свой не бросаешь. Чужой не прощаешь. Слово — закон.

Ты попал к ним не случайно. IP чист. Досье пустое. Кап весит: братан или угроза. Спарк уже хочет проверить на зуб. Глюк сканирует тебя насквозь.

Докажи, что ты "свой". Или удались сам — пока цел.`,
    night_shadow: `**ТЕНЬ НОЧИ** — доска заказов. Не чат.

Вейпер — профессионал "мокрых дел". Хладнокровие — вторая натура. Джитер — параноид-гений, взламывающий системы за кофе. Эхо — призрак, которого не существует.

Репутация — единственная валюта. Ошибка — конец. Здесь не болтают. Делают.

Ты прошёл верификацию. Система не ошибается. Вейпер оценивает: актив или обязательство? Джитер уже в твоих логах. Эхо... Эхо просто смотрит.

Ждёт задача. Цена — жизнь. Готов?`
  };

  return {
    id: `${chatId}_context`,
    title: 'Куда ты попал?',
    description: 'Погружение в мир чата',
    charactersPresent: ['narrator'],
    narration: contexts[chatId],
    autoAdvance: true,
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
  ...{ 'golden_youth_act1_start': createAct1StartScene('golden_youth') },
  // Street Kids
  ...{ 'street_kids_intro': createChatIntroScene('street_kids') },
  ...{ 'street_kids_context': createChatContextScene('street_kids') },
  ...{ 'street_kids_act1_start': createAct1StartScene('street_kids') },
  // Night Shadow
  ...{ 'night_shadow_intro': createChatIntroScene('night_shadow') },
  ...{ 'night_shadow_context': createChatContextScene('night_shadow') },
  ...{ 'night_shadow_act1_start': createAct1StartScene('night_shadow') }
};

export function getScene(id: string): Scene | undefined {
  return INITIAL_SCENES[id];
}

export const SCENE_FLOW: Record<string, string[]> = {
  'name_input': ['chat_selection'],
  'chat_selection': ['golden_youth_intro', 'street_kids_intro', 'night_shadow_intro'],
  'golden_youth_intro': ['golden_youth_context'],
  'golden_youth_context': ['golden_youth_act1_start'],
  'street_kids_intro': ['street_kids_context'],
  'street_kids_context': ['street_kids_act1_start'],
  'night_shadow_intro': ['night_shadow_context'],
  'night_shadow_context': ['night_shadow_act1_start']
};