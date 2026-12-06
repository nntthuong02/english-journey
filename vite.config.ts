import { copyFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

function normalizeBase(rawBase?: string): string {
  const trimmed = (rawBase ?? '/').trim();
  if (!trimmed || trimmed === '/') {
    return '/';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

function pagesSpaFallbackPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'pages-spa-404-fallback',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const indexFile = resolve(outDir, 'index.html');
      const fallbackFile = resolve(outDir, '404.html');
      if (existsSync(indexFile)) {
        copyFileSync(indexFile, fallbackFile);
      }
    },
  };
}

const base = normalizeBase(process.env.VITE_BASE);

export default defineConfig({
  base,
  plugins: [
    react(),
    pagesSpaFallbackPlugin(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/pwa-icon.svg'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        navigateFallback: `${base}index.html`,
      },
      manifest: {
        name: 'Kiddo English',
        short_name: 'Kiddo English',
        description: 'Web học tiếng Anh cho học sinh lớp 1',
        theme_color: '#FFF9EC',
        background_color: '#FFF9EC',
        display: 'standalone',
        orientation: 'landscape',
        start_url: base,
        scope: base,
        icons: [
          {
            src: `${base}icons/pwa-icon.svg`,
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
});
