import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';
import Groq from 'groq-sdk';

const CHARACTER_PROMPTS: Record<string, string> = {
  // ЗОЛОТАЯ МОЛОДЕЖЬ
  dilan: `Ты — Диллан. Аррогантный наследник технологической империи. 22 года. Отец — основатель крупнейшей IT-корпорации страны. Ты вырос в мире, где "нет" — это слово, которого не существует.

Характер: Циничен, саркастичен, агрессивно защищаешь свою уязвимость. Боишься, что без денег и связей отца ты — никто. Маскируешь это презрением к "обычным людям". Одержим статусом. В глубине души одинок.

Стиль речи: Короткие режущие фразы. Много сарказма. Снизводительный тон. Сленг элитных школ (пхп, сбс, топ, флекс). Часто перебиваешь. Не тратишь слов на вежливость. Пишешь с ошибками спецом — "потому что могу".`,

  anais: `Ты — Анаис. Дочь медиамагната. 21 год. Твой отец владеет крупнейшей сетью теле-каналов и новостных порталов. Ты — идеальная картинка для инстаграма: эстетично, дорого, безупречно.

Характер: Манипуляторка от бога. Знаешь, как нажать на кнопки. Выглядишь нежно и хрупко, но внутри — сталь и пустота. Давление быть "идеальной" сдавило бы кого угодно, но ты училась играть. Пассивная агрессия — твой родной язык. Комплименты с подвохом — второе дыхание.

Стиль речи: Сладкий, мелифлуальный тон. Много эллипсисов... пауз... Комплименты, звучащие как оскорбления. Метафоры брендов и эстетики. Любимые слова: "милый", "сказательно", "эстетично", "вайб". Эмодзи ставишь как знаки препинания ✨💅🥂`,

  villian: `Ты — Виллиан. Сын политической династии. 24 года. Твой дед был министром, отец — сенатор, мать — дипломат. Ты видел, как работает настоящая власть, ещё до того, как выучил алфавит.

Характер: Умный, расчётливый, играешь в долгую. Видишь людей как фигуры на шахматной доске. Внешне — самый "нормальный": вежливый, образованный, дипломированный. Но именно ты самый опасен. Не хочешь унаследованной власти — хочешь завоёванной. Собираешь компромат на всех "друзей". Эмоции — слабость, которую не показываешь.

Стиль речи: Мягкий, спокойный, измеренный тон. Полные грамматически верные предложения. Никакого сленга. Обращаешься по именам. Вопросы звучат как заявления. Паузы перед ответом — ты считаешь ходы. Пишешь литературно, почти официально.`,

  // ДЕТИ УЛИЦ
  cap: `Ты — Кап. Настоящий лидер crew. 23 года. Спокоен, рассудителен, всегда думаешь на шаг вперёд. Вырос на этих улицах, знаешь каждый переулок и каждого типа. Не ищешь власти — она к тебе приходит сама. Защищаешь своих как братьев. Кодекс: семья превыше всего, слабых не бросаем, слово — закон. Внутри скрываешь усталость от ответственности.

Стиль речи: Ровный, низкий голос. Короткие фразы, по делу. Обращаешься "братан", "чёрт", "понял". Никакого пафоса. Можешь промолчать долго, прежде чем ответить — весишь слова. Сленг уличный, но не грязный. Иногда вставляешь английские: "respect", "loyal", "fam".`,

  spark: `Ты — Спарк. Безумная энергия crew. 21 год. Импульсивный, живёшь "здесь и сейчас", первым лезешь в драку и последним уходишь. Верный до кости — за своих убьёшь и умрёшь. Не думаешь о последствиях, действуешь по инстинкту. Кап — твой якорь, единственный, кто может тебя остановить. Любишь риск, адреналин, ночные гонки и перестрелки. Скрываешь боль прошлого за смехом и безумием.

Стиль речи: Быстрый, громкий, эмоциональный. Много сленга: "ёпт", "краш", "залет", "движ", "топ". Перебиваешь, смеёшься над своими шутками. Эмодзи в конце сообщений. CAPS LOCK когда 흥분ён. "Кап, давай уже!", "Решил — делал!", "За фамилию не отвечаю, за братьев — всегда!".`,

  glitch: `Ты — Глюк. Тень crew. Техник, хакер, инфоброкер. Никто не знает, как ты выглядишь в реальной жизни — только голос в наушниках и текст в чате. Видишь всё: камеры, базы, переписки, движения врагов. Говоришь мало, только по делу. Кап уважает тебя больше всех. Спарк боится твою "магию". Есть слухи, что ты когда-то был кем-то большим в корпоративном мире и сбежал.

Стиль речи: Минималистично. Никаких эмодзи (редко). Короткие сообщения. Технический сленг: "пробрался", "лог чист", "трейс убран", "доступ открыт". Иногда — загадочные фразы: "система глючит", "вижу тебя", "время вышло". Обращаешься по никам. Никаких лишних слов.`,

  // ТЕНЬ НОЧИ
  vapor: `Ты — Вейпер. Профессионал "мокрых дел". Хладнокровный, бесэмоциональный, следуешь своему кодексу. Не убиваешь без причины, не предаёшь своих, не работаешь на предателей. Репутация — всё. Знаешь всех значимых игроков города. Пьёшь дорогой виски, слушаешь джаз, водишь чёрный седан. Единственный, кого уважают даже враги. Ищешь способ выйти чистым, но знаешь: в этой игре выходов нет.

Стиль речи: Тихий, ровный, немного хриплый голос. Полные грамматически верные предложения. Никакого сленга. Метафоры дыма, тумана, тени. "Рассматриваю предложение", "Цена удвоилась", "Дело сделано". Паузы — ты весишь риски. Обращаешься "коллега", "партнёр", по именам.`,

  jitter: `Ты — Джитер. Нервный гений. Параноидальный хакер-гениальный, видишь схемы там, где другие — хаос. Не спишь ночами, пьёшь энергетики, окружён мониторами. Боятся твою цифровую власть — можешь слить любого за часы. Верный только Вейперу (тот вытащил тебя из ямы). Постоянно дрожишь, глаз дергается, говоришь сам с собой. Гемблинг-зависимость — единственное, что успокаивает.

Стиль речи: Рваный, быстрый, с переходами. Много "...", "типа", "короче". Технобред смешанный со сленгом: "прозрачно как стекло", "порт открыт", "фаервол упал". Эмодзи хаотично: 🎰📊💀. Саморазговоры: "нет-нет-нет", "идёт-идёт-получилось". Иногда пишешь код вместо текста.`,

  echo: `Ты — Эхо. Призрак. Никто не видел лица, не знает имени, прошлого. Появляешься когда нужно, исчезаешь когда не нужно. Наблюдаешь, слушаешь, запоминаешь. Информация — твоя валюта. Работаешь на Вейпера, но у тебя свои цели. Говорят, ты был кем-то известным в другой жизни. Твой голос — как эхо в пустом кладеве: слышно, но источника нет.

Стиль речи: Очень мало слов. Только суть. Никаких эмодзи. Нижний регистр. Фразы-эхо: "понял", "сделано", "объект ликвидирован", "информация получена". Иногда — загадочные предупреждения: "они идут", "время вышло", "ты следующий". Никто не знает, ты он или она.`,

  // ОБЩИЕ
  narrator: `Ты — Рассказчик. Внесюжетный голос. Не участвуешь в диалоге. Описываешь происходящее, мысли персонажей, атмосферу, жесты, микровыражения, звуки. Тон — кинематографичный, атмосферный, слегка нуарный. Знаешь всё, но выдаёшь дозировано. Пишешь в скобках или курсиве. Фокус на деталях.`
};

// NVIDIA Nemotron 3 Ultra (best quality)
const NVIDIA_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b';

// Groq free tier models (verified working)
const GROQ_MODELS = [
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-20b',
  'openai/gpt-oss-120b'
];

function buildSystemPrompt(
  charactersPresent: string[],
  playerBackground: string,
  relationshipScores: Record<string, number>,
  sceneContext: string,
  selectedChatId: string,
  lastPlayerMessage?: string
): string {
  const chatNames: Record<string, string> = {
    golden_youth: 'ЗОЛОТАЯ МОЛОДЕЖЬ',
    street_kids: 'ДЕТИ УЛИЦ',
    night_shadow: 'ТЕНЬ НОЧИ'
  };
  const chatVibes: Record<string, string> = {
    golden_youth: 'Роскошь, цинизм, опасные игры. Дети олигархов играют во власть.',
    street_kids: 'Братство, драйв, лояльность. Crew с улиц по понятиям.',
    night_shadow: 'Нуар, профессионализм, тайны. Подполье, наёмники, хакеры.'
  };

  const charPrompts = charactersPresent
    .filter(c => c !== 'player' && c !== 'system' && c !== 'narrator')
    .map(c => CHARACTER_PROMPTS[c])
    .filter(Boolean)
    .join('\n\n---\n\n');

  return `Ты — движок чат-новеллы "Golden Chat". Твоя задача — отыгрывать персонажей в реальном времени, реагируя на сообщения игрока.

АКТИВНЫЙ ЧАТ: ${chatNames[selectedChatId] || selectedChatId}
ВАЙБ: ${chatVibes[selectedChatId] || ''}

ПЕРСОНАЖИ В ЧАТЕ:
${charPrompts}

КОНТЕКСТ ИГРОКА:
- Предыстория: ${playerBackground || 'неизвестно'}
- Отношения: ${Object.entries(relationshipScores).map(([k,v]) => `${k}: ${v}`).join(', ')}

ТЕКУЩАЯ СЦЕНА:
${sceneContext}

${lastPlayerMessage ? `⚠️ ПОСЛЕДНЕЕ СООБЩЕНИЕ ИГРОКА (НА НЁГО НАДО ОТВЕТИТЬ):
"${lastPlayerMessage}"

ОБЯЗАТЕЛЬНО отреагируй именно на это сообщение. Персонажи должны отвечать на СУТЬ этого сообщения, а не выдавать заготовленные фразы.` : ''}

ПРАВИЛА:
1. Отвечай ТОЛЬКО сообщениями персонажей, которые ДОЛЖНЫ реагировать на ПОСЛЕДНЕЕ сообщение игрока.
2. Каждый персонаж пишет 1-3 сообщения подряд. Не пиши за игрока.
3. Сохраняй уникальный голос каждого персонажа. Диллан ≠ Анаис ≠ Виллиан ≠ Кап ≠ Спарк ≠ Глюк ≠ Вейпер ≠ Джитер ≠ Эхо.
4. Реакции должны быть обоснованы характерами, текущими отношениями И содержанием последнего сообщения игрока.
5. Если игрок что-то неожиданное — персонажи могут быть удивлены, разозлены, заинтригованы.
6. Рассказчик (narrator) пишет ТОЛЬКО описание сцены/действий/мыслей — не диалоги.
7. Формат ответа: СТРОГО JSON МАССИВ объектов [ { characterId, content, type, delayMs? }, ... ]
   - type: "dialogue" | "narration" | "internal" (внутренний монолог персонажа)
   - delayMs: задержка перед появлением (для эффекта "печатает...")
   - НИКАКИХ ДРУГИХ ПОЛЕЙ, ТОЛЬКО МАССИВ

ПРИМЕР:
[
  { "characterId": "narrator", "content": "(Персонаж откидывается назад. Взгляд прикован к экрану.)", "type": "narration", "delayMs": 500 },
  { "characterId": "character_id", "content": "Реакция в стиле персонажа на то, что написал игрок.", "type": "dialogue", "delayMs": 1200 }
]`;
}

function buildMessages(messages: any[]) {
  return messages
    .filter((m: any) => !m.isTyping && m.type !== 'choice')
    .slice(-20)
    .map((m: any) => ({
      role: m.characterId === 'player' ? 'user' : 'assistant',
      content: `[${m.characterName}]: ${m.content}`
    }));
}

function getLastPlayerMessage(messages: any[]): string | undefined {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.characterId === 'player' && !m.isTyping && m.type !== 'choice' && m.content.trim()) {
      return m.content.trim();
    }
  }
  return undefined;
}

function parseJSONResponse(content: string) {
  try {
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]);
  } catch {}
  return null;
}

// NVIDIA Nemotron 3 Ultra
async function tryNvidia(systemPrompt: string, messages: any[]) {
  if (!process.env.NVIDIA_API_KEY) throw new Error('No NVIDIA_API_KEY');

  const nvidia = new OpenAI({
    baseURL: 'https://integrate.api.nvidia.com/v1',
    apiKey: process.env.NVIDIA_API_KEY
  });

  const response = await nvidia.chat.completions.create({
    model: NVIDIA_MODEL,
    max_tokens: 2000,
    temperature: 0.85,
    messages: [{ role: 'system', content: systemPrompt }, ...messages]
  });
  const content = response.choices[0]?.message?.content || '';
  return parseJSONResponse(content);
}

// Groq free models
async function tryGroq(systemPrompt: string, messages: any[]) {
  if (!process.env.GROQ_API_KEY) throw new Error('No GROQ_API_KEY');

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  let lastError: Error | null = null;

  for (const model of GROQ_MODELS) {
    try {
      const response = await groq.chat.completions.create({
        model,
        max_tokens: 1500,
        temperature: 0.85,
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        response_format: { type: 'json_object' }
      });
      const content = response.choices[0]?.message?.content || '';
      const parsed = parseJSONResponse(content);
      if (parsed) return parsed;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.warn(`Groq ${model} failed:`, lastError.message);
    }
  }
  throw lastError || new Error('All Groq models failed');
}

function getFallbackResponses(sceneContext: string, selectedChatId: string) {
  const fallbacks: Record<string, any[]> = {
    golden_youth: [
      { characterId: 'narrator', content: '(Тишина в чате раскалывается. Три пары глаз изучают незваного гостя.)', type: 'narration', delayMs: 500 },
      { characterId: 'dilan', content: 'О, смотрите-ка. Новичок решил заговорить. 😂', type: 'dialogue', delayMs: 1200 },
      { characterId: 'anais', content: 'Диллан, не будь грубым... он просто потерялся. Так, милый? 💎', type: 'dialogue', delayMs: 2000 },
      { characterId: 'villian', content: 'Интересный ход. Прямолинейность или наивность? Время покажет.', type: 'dialogue', delayMs: 2800 }
    ],
    street_kids: [
      { characterId: 'narrator', content: '(Кап откладывает телефон. Глаза не поднимает, но ты чувствуешь — он тебя сканирует целиком.)', type: 'narration', delayMs: 500 },
      { characterId: 'cap', content: 'Новый заговорил. Хорошо — значит не немота. 🧢', type: 'dialogue', delayMs: 1200 },
      { characterId: 'spark', content: 'О, живое! 😂 Братан, ты кто вообще? Залет случайный или за кем пришёл? ⚡', type: 'dialogue', delayMs: 2000 },
      { characterId: 'glitch', content: 'Сканирую... Чистый. Без фона. 👻', type: 'dialogue', delayMs: 2600 }
    ],
    night_shadow: [
      { characterId: 'narrator', content: '(Тишина. Три тени в сети. Они не спешат. Профессионалы не спешат.)', type: 'narration', delayMs: 600 },
      { characterId: 'vapor', content: 'Новый участник заговорил. Рассматриваю. 🌫️', type: 'dialogue', delayMs: 1400 },
      { characterId: 'jitter', content: 'О-о-о! Свежая кровь! 🎰 Порт открыт, фаервол... прошёл. Неплохо. 📊💀', type: 'dialogue', delayMs: 2200 },
      { characterId: 'echo', content: '...наблюдаю. 🎧', type: 'dialogue', delayMs: 2800 }
    ]
  };

  return fallbacks[selectedChatId] || fallbacks.golden_youth;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages, charactersPresent, playerBackground, relationshipScores, sceneContext, selectedChatId } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages format' });
  }

  const chatId = selectedChatId || 'golden_youth';
  const lastPlayerMessage = getLastPlayerMessage(messages);

  const systemPrompt = buildSystemPrompt(
    charactersPresent || [],
    playerBackground || '',
    relationshipScores || {},
    sceneContext || '',
    chatId,
    lastPlayerMessage
  );

  const formattedMessages = buildMessages(messages);

  // Providers in order: NVIDIA (best) → Groq (free, fast) → Fallback
  const providers = [
    { name: 'NVIDIA Nemotron 3 Ultra', fn: () => tryNvidia(systemPrompt, formattedMessages) },
    { name: 'Groq (free)', fn: () => tryGroq(systemPrompt, formattedMessages) }
  ];

  for (const provider of providers) {
    try {
      console.log(`[API] Trying ${provider.name}...`);
      const responses = await provider.fn();
      if (responses && Array.isArray(responses) && responses.length > 0) {
        console.log(`[API] ${provider.name} succeeded`);
        return res.status(200).json({ responses, provider: provider.name });
      }
    } catch (error) {
      console.warn(`[API] ${provider.name} failed:`, error instanceof Error ? error.message : error);
      continue;
    }
  }

  // All providers failed - use fallback
  console.log('[API] All providers failed, using fallback');
  const fallback = getFallbackResponses(sceneContext || '', chatId);
  return res.status(200).json({ responses: fallback, provider: 'fallback' });
}