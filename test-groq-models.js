import Groq from 'groq-sdk';
import 'dotenv/config';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function listModels() {
  try {
    const models = await groq.models.list();
    console.log('=== ALL GROQ MODELS ===');
    models.data.forEach(m => {
      console.log(`  ${m.id}  (owned_by: ${m.owned_by})`);
    });

    console.log('\n=== CHAT MODELS ONLY ===');
    const chatModels = models.data.filter(m => m.id.includes('llama') || m.id.includes('gemma') || m.id.includes('qwen') || m.id.includes('deepseek') || m.id.includes('mixtral'));
    chatModels.forEach(m => console.log(`  ${m.id}`));

  } catch (error) {
    console.error('Error:', error.message);
  }
}

listModels();