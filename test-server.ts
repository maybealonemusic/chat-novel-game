import express from 'express';

const app = express();
const PORT = 3005;

app.get('/api/health', (req, res) => {
  console.log('[TEST] /api/health called');
  res.json({ ok: true, timestamp: Date.now() });
});

app.use((req, res, next) => {
  console.log(`[TEST] Middleware: ${req.path}`);
  if (req.path.startsWith('/api/')) {
    console.log('[TEST] Skipping for API route');
    return next();
  }
  console.log('[TEST] Would proxy to Vite');
  res.send('Proxied');
});

app.listen(PORT, () => {
  console.log(`[TEST] Server listening on port ${PORT}`);
});