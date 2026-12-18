import express from 'express';
import { createServer } from 'http';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { spawn } from 'child_process';
import 'dotenv/config';

// Import shared LLM logic
import {
  buildSystemPrompt,
  buildMessages,
  tryNvidia,
  tryOpenRouter,
  getFallbackResponses,
  validateResponses,
  validateChatId,
  getServerCharactersPresent,
  getMetricsSummary
} from './src/lib/llm/index.js';
import { CHAT_CHARACTERS } from './src/lib/llm/characterPrompts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const VITE_PORT = parseInt(process.env.VITE_PORT || String(PORT + 1), 10);

console.log('[SERVER START] Starting Golden Chat server with updated proxy middleware (ws: false) - VERSION 2');

// Global request logging - MUST be first
app.use((req, res, next) => {
  console.log(`[GLOBAL] ${req.method} ${req.path}`);
  next();
});

app.use(express.json({ limit: '5mb' }));

// CORS - restrict in production
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:5173'];
app.use((req, res, next) => {
  console.log(`[CORS Middleware] Path: ${req.path}, Method: ${req.method}`);
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Shared chat handler function
async function handleChat(req: express.Request, res: express.Response) {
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

app.post('/api/chat', handleChat);
app.post('/api/chat-main', handleChat);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

// Metrics endpoint for LLM observability
app.get('/api/metrics', (req, res) => {
  res.json(getMetricsSummary());
});

const server = createServer(app);

// Handle EADDRINUSE gracefully - don't exit, just log
server.on('error', (err: any) => {
  console.error(`[Server Error] ${err.code}: ${err.message}`);
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Another server might be running.`);
    console.error('This is likely the Vite dev server starting on the wrong port.');
    // Don't exit, let Vite output show
  } else {
    throw err;
  }
});

// Proxy to Vite dev server in development - only for non-API routes
// Create proxy middleware WITHOUT ws: true to avoid intercepting WebSocket upgrades
// HMR WebSocket will connect directly to Vite port (configured in vite.config.ts)
const viteProxy = createProxyMiddleware({
  target: `http://localhost:${VITE_PORT}`,
  changeOrigin: true,
  ws: false, // Disable WebSocket proxying - HMR connects directly to Vite
  logLevel: 'silent',
  onError: (err, req, res) => {
    console.warn('[Proxy] Vite not available, serving static fallback');
    res.status(503).send('Vite dev server not ready');
  }
});

// Custom middleware that runs BEFORE proxy - skips proxy for API routes entirely
// This is the reliable pattern (used in test-proxy.ts) that avoids the "Upgrade Required" issue
app.use((req, res, next) => {
  console.log(`[Proxy Middleware] Path: ${req.path}, Method: ${req.method}`);
  if (req.path.startsWith('/api/')) {
    console.log('[Proxy Middleware] Skipping proxy for API route');
    return next();
  }
  console.log('[Proxy Middleware] Proxying to Vite');
  viteProxy(req, res, next);
});

// Start main server FIRST to claim port 3000 before Vite's HMR WebSocket server tries to bind
server.listen(PORT, () => {
  console.log(`[Main] server.listen callback - server is listening on port ${PORT}`);
  console.log(`🚀 Golden Chat server starting on port ${PORT}...`);
  console.log(`   Vite dev server will start on port ${VITE_PORT}`);

  // Start Vite dev server AFTER main server is listening
  // This avoids race condition where Vite's HMR WebSocket server tries to bind to port 3000
  const viteEnv = { ...process.env };
  delete viteEnv.PORT; // Unset PORT so Vite doesn't use it
  viteEnv.VITE_PORT = String(VITE_PORT);

  const vite = spawn('cmd', ['/c', `npx vite --port ${VITE_PORT} --host --bypass-lock`], {
    cwd: __dirname,
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: false,
    env: viteEnv
  });

  vite.stdout.on('data', (data) => {
    const str = data.toString();
    console.log(`[Vite] ${str.trim()}`);
    if (str.includes('ready in') || str.includes('Local:')) {
      console.log(`\n✅ Server ready at http://localhost:${PORT}`);
      console.log(`📱 iPhone (WiFi): http://192.168.0.26:${PORT}`);
    }
  });

  vite.stderr.on('data', (data) => {
    console.error(`[Vite Error] ${data}`);
  });

  vite.on('close', (code) => {
    console.log(`Vite process exited with code ${code}`);
    // Don't exit the main server process - Vite might restart or we can run without it
    // process.exit(code || 0);
  });
});

// Graceful shutdown with timeout
function shutdown() {
  console.log('\n🛑 Shutting down...');
  vite.kill();
  server.close(() => process.exit(0));

  // Force exit after 10 seconds if graceful shutdown hangs
  setTimeout(() => {
    console.error('⚠️ Force exit after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);