import { build } from 'esbuild';
import { mkdirSync } from 'fs';

// Bundle api/chat.ts as the main API handler for Vercel
// This is a lightweight handler without Express, using shared LLM logic
const entryPoint = 'api/chat.ts';
const outFile = 'api/chat-main.js';

// Ensure api directory exists
mkdirSync('api', { recursive: true });

// Externalize @vercel/node and other Node.js built-ins
const externalModules = ['@vercel/node'];

await build({
  entryPoints: [entryPoint],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: outFile,
  external: externalModules,
  define: {
    'process.env.NODE_ENV': '"production"'
  }
});

console.log(`API bundled successfully from ${entryPoint} to ${outFile}`);