import express from 'express';
import { createServer } from 'http';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app = express();
const PORT = 3006;
const VITE_PORT = 3007;

app.get('/api/health', (req, res) => {
  console.log('[TEST] /api/health called');
  res.json({ ok: true, timestamp: Date.now() });
});

// Create proxy but DON'T use it yet
const viteProxy = createProxyMiddleware({
  target: `http://localhost:${VITE_PORT}`,
  changeOrigin: true,
  ws: false,
  logLevel: 'silent',
  onError: (err, req, res) => {
    console.warn('[Proxy] Vite not available');
    res.status(503).send('Vite dev server not ready');
  }
});

// Custom middleware - runs BEFORE proxy
app.use((req, res, next) => {
  console.log(`[Test Proxy Middleware] Path: ${req.path}`);
  if (req.path.startsWith('/api/')) {
    console.log('[Test Proxy Middleware] Skipping proxy for API route');
    return next();
  }
  console.log('[Test Proxy Middleware] Proxying to Vite');
  viteProxy(req, res, next);
});

const server = createServer(app);

server.listen(PORT, () => {
  console.log(`🚀 Test proxy server on port ${PORT}`);
});