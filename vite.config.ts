import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// Get port from environment (set by server.js) or default to 3000
const VITE_PORT = parseInt(process.env.VITE_PORT || process.env.PORT || '3000', 10);

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Golden Chat — Чат-новелла',
        short_name: 'Golden Chat',
        description: 'Попади в чат богатых детей. Выживи. Выиграй.',
        theme_color: '#1a1a2e',
        background_color: '#0f0f1a',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          },
          {
            src: '/icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ],
        categories: ['games', 'entertainment'],
        lang: 'ru',
        dir: 'ltr'
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.anthropic\.com\/.*/i,
            handler: 'NetworkOnly'
          }
        ]
      }
    })
  ],
  server: {
    port: VITE_PORT,
    host: true,
    hmr: {
      // HMR client connects directly to Vite port (not through main server proxy)
      // This avoids the "Upgrade Required" issue with http-proxy-middleware
      port: VITE_PORT,
      host: 'localhost',
      protocol: 'ws'
    }
  }
})