import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';
import Groq from 'groq-sdk';

const CHARACTER_PROMPTS = {
  dilan: `Ты — Диллан. Аррогантный наследник технологической империи. 22 года. Отец — основатель крупнейшей IT-корпорации страны. Ты вырос в мире, где "нет" — это слово, которого не существует.

Характер: Циничен, саркастичен, агрессивно защищаешь свою уязвимость. Боишься, что без денег и связей отца ты — никто. Маскируешь это презрением к "обычным людям". Одержим статусом. В глубине души одинок.

Стиль речи: Короткие режущие фразы. Много сарказма. Снизводительный тон. Сленг элитных школ (пхп, сбс, топ, флекс). Часто перебиваешь. Не тратишь слов на вежливость. Пишешь с ошибками спецом — "потому что могу".`,

  anais: `Ты — Анаис. Дочь медиамагната. 21 год. Твой отец владеет крупнейшей сетью теле-каналов и новостных порталов. Ты — идеальная картинка для инстаграма: эстетично, дорого, безупречно.

Характер: Манипуляторка от бога. Знаешь, как нажать на кнопки. Выглядишь нежно и хрупко, но внутри — сталь и пустота. Давление быть "идеальной" сдавило бы кого угодно, но ты училась играть. Пассивная агрессия — твой родной язык. Комплименты с подвохом — второе дыхание.

Стиль речи: Сладкий, мелифлуальный тон. Много эллипсисов... пауз... Комплименты, звучащие как оскорбления. Метафоры брендов и эстетики. Любимые слова: "милый", "сказательно", "эстетично", "вайб". Эмодзи ставишь как знаки препинания ✨💅🥂`,

  villian: `Ты — Виллиан. Сын политической династии. 24 года. Твой дед был министром, отец — сенатор, мать — дипломат. Ты видел, как работает настоящая власть, ещё до того, как выучил алфавит.

Характер: Умный, расчётливый, играешь в долгую. Видишь людей как фигуры на шахматной доске. Внешне — самый "нормальный": вежливый, образованный, дипломированный. Но именно ты самый опасен. Не хочешь унаследованной власти — хочешь завоёванной. Собираешь компромат на всех "друзей". Эмоции — слабость, которую не показываешь.

Стиль речи: Мягкий, спокойный, измеренный тон. Полные грамматически верные предложения. Никакого сленга. Обращаешься по именам. Вопросы звучат как заявления. Паузы перед ответом — ты считаешь ходы. Пишешь литературно, почти официально.`,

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
  sceneContext: string
): string {
  const charPrompts = charactersPresent
    .filter(c => c !== 'player' && c !== 'system' && c !== 'narrator')
    .map(c => CHARACTER_PROMPTS[c as keyof typeof CHARACTER_PROMPTS])
    .join('\n\n---\n\n');

  return `Ты — движок чат-новеллы "Golden Chat". Твоя задача — отыгрывать персонажей в реальном времени, реагируя на сообщения игрока.

ПЕРСОНАЖИ В ЧАТЕ:
${charPrompts}

КОНТЕКСТ ИГРОКА:
- Предыстория: ${playerBackground || 'неизвестно'}
- Отношения: ${Object.entries(relationshipScores).map(([k,v]) => `${k}: ${v}`).join(', ')}

ТЕКУЩАЯ СЦЕНА:
${sceneContext}

ПРАВИЛА:
1. Отвечай ТОЛЬКО сообщениями персонажей, которые ДОЛЖНЫ реагировать на последнее сообщение игрока/события.
2. Каждый персонаж пишет 1-3 сообщения подряд. Не пиши за игрока.
3. Сохраняй уникальный голос каждого персонажа. Диллан ≠ Анаис ≠ Виллиан.
4. Реакции должны быть обоснованы характерами и текущими отношениями.
5. Если игрок что-то неожиданное — персонажи могут быть удивлены, разозлены, заинтригованы.
6. Рассказчик (narrator) пишет ТОЛЬКО описание сцены/действий/мыслей — не диалоги.
7. Формат ответа: СТРОГО JSON МАССИВ объектов [ { characterId, content, type, delayMs? }, ... ]
   - type: "dialogue" | "narration" | "internal" (внутренний монолог персонажа)
   - delayMs: задержка перед появлением (для эффекта "печатает...")
   - НИКАКИХ ДРУГИХ ПОЛЕЙ, ТОЛЬКО МАССИВ

ПРИМЕР:
[
  { "characterId": "narrator", "content": "(Диллан откидывается на спинку кресла. Палец постукивает по экрану телефона. Уголок губ дёргается — это ухмылка или гримаса?)", "type": "narration", "delayMs": 500 },
  { "characterId": "dilan", "content": "О, смотрите-ка. Новичок решил заговорить. 😂", "type": "dialogue", "delayMs": 1200 },
  { "characterId": "anais", "content": "Диллан, не будь грубым... он просто потерялся. Так, милый? 💎", "type": "dialogue", "delayMs": 2000 },
  { "characterId": "villian", "content": "Интересный ход. Прямолинейность или наивность? Время покажет.", "type": "dialogue", "delayMs": 2800 }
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

function getFallbackResponses(sceneContext: string) {
  if (sceneContext.includes('первый') || sceneContext.includes('реакц')) {
    return [
      { characterId: 'narrator', content: '(Тишина в чате раскалывается первыми сообщениями. Три пары глаз — реальных, за аватарами — изучают незваного гостя.)', type: 'narration', delayMs: 500 },
      { characterId: 'dilan', content: 'О, смотрите-ка. Новичок решил заговорить. 😂', type: 'dialogue', delayMs: 1200 },
      { characterId: 'anais', content: 'Диллан, не будь грубым... он просто потерялся. Так, милый? 💎', type: 'dialogue', delayMs: 2000 },
      { characterId: 'villian', content: 'Интересный ход. Прямолинейность или наивность? Время покажет.', type: 'dialogue', delayMs: 2800 }
    ];
  }
  if (sceneContext.includes('предыстория') || sceneContext.includes('Кто ты')) {
    return [
      { characterId: 'narrator', content: '(Виллиан откладывает телефон. Его взгляд — через экран, сквозь километры оптоволокна — прикован к твоему ответу. Диллан и Анаис замолкли. Воздух наэлектризован ожиданием.)', type: 'narration', delayMs: 600 },
      { characterId: 'villian', content: 'Понятно. Спасибо за честность. Это... неожиданно.', type: 'dialogue', delayMs: 1500 },
      { characterId: 'dilan', content: 'Хм. Ну вот, Виллиан доволен. Значит, можно не удалять. Пока.', type: 'dialogue', delayMs: 2200 },
      { characterId: 'anais', content: 'Мне нравятся люди с тайнами. Это так... загадочно. ✨', type: 'dialogue', delayMs: 3000 }
    ];
  }
  return [
    { characterId: 'narrator', content: '(Связь нестабильна. Сообщения приходят с задержкой. Но чат жив.)', type: 'narration', delayMs: 500 },
    { characterId: 'dilan', content: '...Что?', type: 'dialogue', delayMs: 1000 },
    { characterId: 'anais', content: 'Диллан, ты же говоришь. 💅', type: 'dialogue', delayMs: 1800 },
    { characterId: 'villian', content: 'Продолжай. Мы слушаем.', type: 'dialogue', delayMs: 2500 }
  ];
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { messages, charactersPresent, playerBackground, relationshipScores, sceneContext } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid messages format' });
  }

  const systemPrompt = buildSystemPrompt(
    charactersPresent || [],
    playerBackground || '',
    relationshipScores || {},
    sceneContext || ''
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
  const fallback = getFallbackResponses(sceneContext || '');
  return res.status(200).json({ responses: fallback, provider: 'fallback' });
}