import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  apiKey: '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'
});

async function listModels() {
  try {
    const models = await client.models.list();
    console.log('=== NVIDIA API MODELS ===');
    models.data.forEach(m => console.log(`  ${m.id}`));
  } catch (error) {
    console.error('Error:', error.message);
  }
}

listModels();