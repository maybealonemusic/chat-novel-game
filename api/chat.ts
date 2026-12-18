import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  buildSystemPrompt,
  buildMessages,
  tryNvidia,
  tryGroq,
  tryOpenRouter,
  getFallbackResponses,
  validateResponses,
  validateChatId,
  getServerCharactersPresent
} from '../src/lib/llm/index.js';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

function handleCors(req: VercelRequest, res: VercelResponse) {
  Object.entries(corsHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return true;
  }
  return false;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (handleCors(req, res)) return;

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { messages, charactersPresent, playerBackground, relationshipScores, sceneContext, selectedChatId, requestId } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Invalid messages format' });
    }

    // Validate selectedChatId (server-side)
    const chatId = validateChatId(selectedChatId);

    // Server-side derive charactersPresent from chatId for security
    // (Don't trust client-provided charactersPresent)
    const serverCharactersPresent = getServerCharactersPresent(chatId);

    const systemPrompt = buildSystemPrompt({
      charactersPresent: serverCharactersPresent,
      playerBackground: playerBackground || '',
      relationshipScores: relationshipScores || {},
      sceneContext: sceneContext || '',
      selectedChatId: chatId
    });

    const formattedMessages = buildMessages(messages);

    // Providers in order: NVIDIA (primary) → OpenRouter (fallback) → Fallback
    const providers = [
      { name: 'NVIDIA Nemotron 3 Ultra', fn: () => tryNvidia(systemPrompt, formattedMessages, chatId, requestId) },
      { name: 'OpenRouter', fn: () => tryOpenRouter(systemPrompt, formattedMessages, chatId, requestId) }
    ];

    for (const provider of providers) {
      try {
        console.log(`[API] Trying ${provider.name}...`);
        const responses = await provider.fn();

        // Validate response structure and content (shared validation)
        const validatedResponses = validateResponses(responses, chatId);

        if (validatedResponses.length > 0) {
          console.log(`[API] ${provider.name} succeeded with ${validatedResponses.length} valid messages`);
          return res.json({ responses: validatedResponses, provider: provider.name });
        } else {
          console.warn(`[API] ${provider.name} returned no valid responses after validation`);
        }
      } catch (error) {
        // Sanitize error logs
        const errMsg = error instanceof Error ? error.message : String(error);
        console.warn(`[API] ${provider.name} failed:`, errMsg.replace(/sk-[a-zA-Z0-9]+/g, '[REDACTED]'));
        continue;
      }
    }

    // All providers failed - use fallback
    console.log('[API] All providers failed, using fallback');
    const fallback = getFallbackResponses(chatId, sceneContext || '');
    return res.json({ responses: fallback, provider: 'fallback' });
  } catch (error) {
    console.error('[API] Unexpected error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}