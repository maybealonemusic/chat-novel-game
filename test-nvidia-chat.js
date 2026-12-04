import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  apiKey: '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'
});

const testModels = [
  'nvidia/nemotron-3-ultra-550b-a55b',
  'google/gemma-3-12b-it',
  'google/gemma-3-4b-it',
  'moonshotai/kimi-k3.1-pro',
  'z-ai/glm-5.3-flash',
  'minimaxai/minimax-m3.1-flash',
  'mistralai/mistral-large-4-1t-a52b'
];

async function testModel(model) {
  try {
    const response = await client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'Привет! Ответь 2-3 предложениями на русском: кто ты?' }],
      max_tokens: 100,
      temperature: 0.7
    });
    const content = response.choices[0]?.message?.content || '';
    console.log(`✅ ${model}: ${content.trim()}`);
    return true;
  } catch (error) {
    console.log(`❌ ${model}: ${error.message.split('\n')[0]}`);
    return false;
  }
}

async function testAll() {
  console.log('=== TESTING NVIDIA CHAT MODELS ===\n');
  for (const model of testModels) {
    await testModel(model);
  }
}

testAll();