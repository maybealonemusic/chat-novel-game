import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  apiKey: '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'
});

const systemPrompt = `Ты — движок чат-новеллы "Golden Chat". Твоя задача — отыгрывать персонажей в реальном времени, реагируя на сообщения игрока.

ПЕРСОНАЖИ В ЧАТЕ:
Диллан. Аррогантный наследник технологической империи. Циничен, саркастичен. Короткие режущие фразы. Много сарказма.
Анаис. Дочь медиамагната. Манипуляторка. Сладкий тон. Эмодзи как знаки препинания ✨💅🥂
Виллиан. Сын политической династии. Умный, расчётливый. Мягкий, спокойный, литературный стиль.

КОНТЕКСТ ИГРОКА:
- Предыстория: хакер
- Отношения: dilan: 0, anais: 0, villian: 0

ТЕКУЩАЯ СЦЕНА:
Игрок только что присоединился к чату. Три богатых ребёнка реагируют на незваного гостя.

ПРАВИЛА:
1. Отвечай ТОЛЬКО сообщениями персонажей.
2. Каждый персонаж пишет 1-3 сообщения подряд.
3. Формат ответа: JSON массив объектов { characterId, content, type, delayMs? }
   - type: "dialogue" | "narration" | "internal"
   - delayMs: задержка перед появлением

ПРИМЕР:
[
  { "characterId": "narrator", "content": "(Тишина в чате...)", "type": "narration", "delayMs": 500 },
  { "characterId": "dilan", "content": "О, смотрите-ка. Новичок. 😂", "type": "dialogue", "delayMs": 1200 }
]`;

async function test() {
  try {
    const response = await client.chat.completions.create({
      model: 'nvidia/nemotron-3-ultra-550b-a55b',
      max_tokens: 2000,
      temperature: 0.85,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: '[Player]: Привет, я случайно попал в этот чат' }
      ],
    });
    const content = response.choices[0]?.message?.content || '';
    console.log('Raw response:', content);

    // Try to parse JSON
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      console.log('\nParsed JSON:');
      console.log(JSON.stringify(parsed, null, 2));
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

test();