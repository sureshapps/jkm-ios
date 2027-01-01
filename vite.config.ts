import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      manifest: {
        name: 'JomKumpul Rewards', short_name: 'JomKumpul', description: 'Save & Kumpul. Shop, earn points, and enjoy exclusive rewards.',
        display: 'standalone', background_color: '#F2EFE7', theme_color: '#F2EFE7',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2}', 'img/*.webp', 'data/*.json'],
        globIgnores: ['img/banner-*-1600.webp'],
        runtimeCaching: [{ urlPattern: /\/(logos|img)\/.*\.webp$/, handler: 'StaleWhileRevalidate', options: { cacheName: 'pictures', expiration: { maxEntries: 200 } } }],
      },
    }),
  ],
  test: { environment: 'jsdom', include: ['tests/**/*.test.{ts,tsx}'] },
});
