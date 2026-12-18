import OpenAI from 'openai';
import Groq from 'groq-sdk';
import { parseJSONResponse } from './utils';
import { recordMetric } from './metrics';

const NVIDIA_MODEL = 'nvidia/nemotron-3-ultra-550b-a55b';

// OpenRouter models (free tier models with :free suffix, paid tier if key has credits)
const OPENROUTER_MODELS = [
  'nvidia/nemotron-3-ultra-550b-a55b:free',  // Same as NVIDIA direct, FREE on OpenRouter
  'meta/muse-ember-1.1:free',                 // Free model, good for agent work
  'google/gemma-4-26b-a4b-it:free',           // Gemma 4 26B free
  'google/gemma-4-31b-it:free',               // Gemma 4 31B free
  'nvidia/nemotron-3.5-super-vl:free',        // Multimodal Nemotron free
  'liquid/lfm-3-1.7b:free'                    // Small fast model free
] as const;

// Groq models with JSON mode support (updated 2025: working models on free tier)
const GROQ_MODELS = [
  'llama3-8b-8192',
  'llama3-70b-8192',
  'gemma2-9b-it'
] as const;

// Per-model config for Groq (some support response_format, some don't)
const GROQ_MODEL_CONFIG: Record<string, { supportsJsonFormat: boolean }> = {
  'llama3-8b-8192': { supportsJsonFormat: true },
  'llama3-70b-8192': { supportsJsonFormat: true },
  'gemma2-9b-it': { supportsJsonFormat: false },
};

// Lazy initialization for Vercel/serverless compatibility
let nvidiaClient: OpenAI | null = null;
let groqClient: Groq | null = null;
let openRouterClient: OpenAI | null = null;

function getNvidiaClient(): OpenAI {
  if (!nvidiaClient && process.env.NVIDIA_API_KEY) {
    nvidiaClient = new OpenAI({
      baseURL: 'https://integrate.api.nvidia.com/v1',
      apiKey: process.env.NVIDIA_API_KEY
    });
  }
  if (!nvidiaClient) throw new Error('NVIDIA client not initialized');
  return nvidiaClient;
}

function getGroqClient(): Groq {
  if (!groqClient && process.env.GROQ_API_KEY) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  if (!groqClient) throw new Error('Groq client not initialized');
  return groqClient;
}

function getOpenRouterClient(): OpenAI {
  if (!openRouterClient && process.env.OPENROUTER_API_KEY) {
    openRouterClient = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY
    });
  }
  if (!openRouterClient) throw new Error('OpenRouter client not initialized');
  return openRouterClient;
}

async function callWithTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timeout after ${timeoutMs}ms`)), timeoutMs)
    )
  ]);
}

function extractChatId(systemPrompt: string): string {
  // Extract chat ID from system prompt (format: "АКТИВНЫЙ ЧАТ: <name>")
  const match = systemPrompt.match(/АКТИВНЫЙ ЧАТ:\s*(\S+)/);
  if (match) {
    const name = match[1];
    const chatMap: Record<string, string> = {
      'ЗОЛОТАЯ': 'golden_youth',
      'МОЛОДЕЖЬ': 'golden_youth',
      'ДЕТИ': 'street_kids',
      'УЛИЦ': 'street_kids',
      'ТЕНЬ': 'night_shadow',
      'НОЧИ': 'night_shadow'
    };
    return chatMap[name] || 'golden_youth';
  }
  return 'golden_youth';
}

export async function tryNvidia(systemPrompt: string, messages: any[], chatId?: string, requestId?: string): Promise<any[]> {
  const client = getNvidiaClient();
  const startTime = Date.now();
  const effectiveChatId = chatId || extractChatId(systemPrompt);

  // Add cache-busting to system prompt
  const cacheBuster = requestId ? `\n\n[CACHE_BUSTER: ${requestId} - This is a UNIQUE request. Do NOT return cached responses.]` : '';
  const systemPromptWithCacheBuster = systemPrompt + cacheBuster;

  const timeoutMs = 30000;
  let success = false;
  let validatedMessages = 0;
  let error: string | undefined;
  let parsed: any[] = [];

  try {
    const response = await callWithTimeout(
      client.chat.completions.create({
        model: NVIDIA_MODEL,
        max_tokens: 2000,
        temperature: 0.85,
        messages: [{ role: 'system', content: systemPromptWithCacheBuster }, ...messages]
      }),
      timeoutMs,
      'NVIDIA'
    );

    const content = response.choices[0]?.message?.content || '';
    console.log('[NVIDIA] Raw response:', content.substring(0, 500));

    // With response_format: json_object, we should get a JSON object
    // The system prompt demands an array, so parse and extract
    const parsedResult = parseJSONResponse(content);
    if (parsedResult && parsedResult.length > 0) {
      parsed = parsedResult;
      success = true;
      validatedMessages = parsed.length;
      console.log(`[NVIDIA] Success in ${Date.now() - startTime}ms, ${parsed.length} messages`);
      return parsed;
    }

    // Fallback: try direct JSON parse (response_format may return object)
    try {
      const obj = JSON.parse(content);
      if (obj && typeof obj === 'object') {
        if (Array.isArray(obj)) { parsed = obj; success = true; validatedMessages = obj.length; return parsed; }
        if (obj.characterId && obj.content && obj.type) { parsed = [obj]; success = true; validatedMessages = 1; return parsed; }
        const keys = Object.keys(obj);
        if (keys.length === 1 && Array.isArray(obj[keys[0]])) { parsed = obj[keys[0]]; success = true; validatedMessages = obj[keys[0]].length; return parsed; }
      }
    } catch {}

    console.warn('[NVIDIA] Failed to parse valid response');
    error = 'Failed to parse valid response';
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
    console.warn('[NVIDIA] Request failed:', error);
  } finally {
    recordMetric({
      provider: 'NVIDIA',
      model: NVIDIA_MODEL,
      chatId: effectiveChatId,
      success,
      latencyMs: Date.now() - startTime,
      validatedMessages,
      timestamp: Date.now(),
      error
    });
  }

  return [];
}

export async function tryGroq(systemPrompt: string, messages: any[], chatId?: string, requestId?: string): Promise<any[]> {
  const client = getGroqClient();
  const startTime = Date.now();
  const effectiveChatId = chatId || extractChatId(systemPrompt);

  // Add cache-busting to system prompt
  const cacheBuster = requestId ? `\n\n[CACHE_BUSTER: ${requestId} - This is a UNIQUE request. Do NOT return cached responses.]` : '';
  const systemPromptWithCacheBuster = systemPrompt + cacheBuster;

  let lastError: Error | null = null;
  let finalError: string | undefined;

  for (const model of GROQ_MODELS) {
    const config = GROQ_MODEL_CONFIG[model] || { supportsJsonFormat: false };
    const timeoutMs = 20000;

    // Try up to 2 times per model (retry on transient errors)
    for (let attempt = 1; attempt <= 2; attempt++) {
      const attemptStartTime = Date.now();
      let success = false;
      let validatedMessages = 0;
      let error: string | undefined;

      try {
        const requestParams: any = {
          model,
          max_tokens: 1500,
          temperature: 0.85,
          messages: [{ role: 'system', content: systemPromptWithCacheBuster }, ...messages]
        };

        // Use response_format for models that support it
        if (config.supportsJsonFormat) {
          requestParams.response_format = { type: 'json_object' };
        }

        const response = await callWithTimeout(
          client.chat.completions.create(requestParams),
          timeoutMs,
          `Groq ${model} (attempt ${attempt})`
        );

        const content = response.choices[0]?.message?.content || '';
        console.log(`[Groq ${model}] Raw response:`, content.substring(0, 500));

        const parsed = parseJSONResponse(content);
        if (parsed && parsed.length > 0) {
          success = true;
          validatedMessages = parsed.length;
          console.log(`[Groq ${model}] Success in ${Date.now() - startTime}ms, ${parsed.length} messages`);
          recordMetric({
            provider: 'Groq',
            model,
            chatId: effectiveChatId,
            success: true,
            latencyMs: Date.now() - attemptStartTime,
            validatedMessages: parsed.length,
            timestamp: Date.now()
          });
          return parsed;
        }

        error = 'Invalid response structure';
        console.warn(`[Groq ${model}] Invalid response structure, attempt ${attempt}/2`);
      } catch (e) {
        lastError = e instanceof Error ? e : new Error(String(e));
        error = lastError.message;
        console.warn(`[Groq ${model}] Attempt ${attempt}/2 failed:`, error);
        if (attempt === 1) {
          // Small backoff before retry
          await new Promise(r => setTimeout(r, 500));
        }
      } finally {
        recordMetric({
          provider: 'Groq',
          model,
          chatId: effectiveChatId,
          success,
          latencyMs: Date.now() - attemptStartTime,
          validatedMessages,
          timestamp: Date.now(),
          error
        });
      }
    }
  }

  finalError = lastError?.message || 'All Groq models failed';
  recordMetric({
    provider: 'Groq',
    model: 'multiple',
    chatId: effectiveChatId,
    success: false,
    latencyMs: Date.now() - startTime,
    validatedMessages: 0,
    timestamp: Date.now(),
    error: finalError
  });

  throw lastError || new Error('All Groq models failed');
}

export async function tryOpenRouter(systemPrompt: string, messages: any[], chatId?: string, requestId?: string): Promise<any[]> {
  const client = getOpenRouterClient();
  const startTime = Date.now();
  const effectiveChatId = chatId || extractChatId(systemPrompt);

  // Add cache-busting to system prompt
  const cacheBuster = requestId ? `\n\n[CACHE_BUSTER: ${requestId} - This is a UNIQUE request. Do NOT return cached responses.]` : '';
  const systemPromptWithCacheBuster = systemPrompt + cacheBuster;

  let lastError: Error | null = null;
  let finalError: string | undefined;

  for (const model of OPENROUTER_MODELS) {
    const timeoutMs = 25000;

    // Try up to 2 times per model (retry on transient errors)
    for (let attempt = 1; attempt <= 2; attempt++) {
      const attemptStartTime = Date.now();
      let success = false;
      let validatedMessages = 0;
      let error: string | undefined;

      try {
        const requestParams: any = {
          model,
          max_tokens: 1500,
          temperature: 0.85,
          messages: [{ role: 'system', content: systemPromptWithCacheBuster }, ...messages]
        };

        // OpenRouter supports response_format for most models
        requestParams.response_format = { type: 'json_object' };

        const response = await callWithTimeout(
          client.chat.completions.create(requestParams),
          timeoutMs,
          `OpenRouter ${model} (attempt ${attempt})`
        );

        const content = response.choices[0]?.message?.content || '';
        console.log(`[OpenRouter ${model}] Raw response:`, content.substring(0, 500));

        const parsed = parseJSONResponse(content);
        if (parsed && parsed.length > 0) {
          success = true;
          validatedMessages = parsed.length;
          console.log(`[OpenRouter ${model}] Success in ${Date.now() - startTime}ms, ${parsed.length} messages`);
          recordMetric({
            provider: 'OpenRouter',
            model,
            chatId: effectiveChatId,
            success: true,
            latencyMs: Date.now() - attemptStartTime,
            validatedMessages: parsed.length,
            timestamp: Date.now()
          });
          return parsed;
        }

        error = 'Invalid response structure';
        console.warn(`[OpenRouter ${model}] Invalid response structure, attempt ${attempt}/2`);
      } catch (e) {
        lastError = e instanceof Error ? e : new Error(String(e));
        error = lastError.message;
        console.warn(`[OpenRouter ${model}] Attempt ${attempt}/2 failed:`, error);
        if (attempt === 1) {
          // Small backoff before retry
          await new Promise(r => setTimeout(r, 500));
        }
      } finally {
        recordMetric({
          provider: 'OpenRouter',
          model,
          chatId: effectiveChatId,
          success,
          latencyMs: Date.now() - attemptStartTime,
          validatedMessages,
          timestamp: Date.now(),
          error
        });
      }
    }
  }

  finalError = lastError?.message || 'All OpenRouter models failed';
  recordMetric({
    provider: 'OpenRouter',
    model: 'multiple',
    chatId: effectiveChatId,
    success: false,
    latencyMs: Date.now() - startTime,
    validatedMessages: 0,
    timestamp: Date.now(),
    error: finalError
  });

  throw lastError || new Error('All OpenRouter models failed');
}