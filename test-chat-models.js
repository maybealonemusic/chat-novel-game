import Groq from 'groq-sdk';
import 'dotenv/config';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const testModels = [
  'qwen/qwen3.8-27b',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b'
];

async function testModel(model) {
  try {
    const response = await groq.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'Привет! Ответь одним словом: работает' }],
      max_tokens: 50,
      temperature: 0.7
    });
    const content = response.choices[0]?.message?.content || '';
    console.log(`✅ ${model}: ${content.trim()}`);
    return true;
  } catch (error) {
    console.log(`❌ ${model}: ${error.message}`);
    return false;
  }
}

async function testAll() {
  console.log('=== TESTING CHAT MODELS ===\n');
  for (const model of testModels) {
    await testModel(model);
  }
}

testAll();