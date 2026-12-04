import OpenAI from 'openai';
import 'dotenv/config';

const client = new OpenAI({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  apiKey: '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'
});

async function testModels() {
  const models = [
    'nvidia/nemotron-3-ultra',
    'nvidia/nemotron-3-ultra-550b',
    'nvidia/llama-3.1-nemotron-70b-instruct',
    'meta/llama-3.1-405b-instruct',
    'meta/llama-3.1-70b-instruct',
    'meta/llama-3.1-8b-instruct',
    'google/gemma-2-9b-it'
  ];

  for (const model of models) {
    try {
      const response = await client.chat.completions.create({
        model,
        messages: [{ role: 'user', content: 'Привет! Ответь одним словем: работает' }],
        max_tokens: 50,
        temperature: 0.7
      });
      const content = response.choices[0]?.message?.content || '';
      console.log(`✅ ${model}: ${content.trim()}`);
    } catch (error) {
      console.log(`❌ ${model}: ${error.message.split('\n')[0]}`);
    }
  }
}

testModels();