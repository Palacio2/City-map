/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL } from './shared/siteConfig.ts';

export default defineConfig(() => {
  return {
    plugins: [
      tailwindcss(),
      react(),
      tsconfigPaths(),
      { name: 'site-url', transformIndexHtml: html => html.replaceAll('__SITE_URL__', SITE_URL) }
    ],
    resolve: {
      alias: {
        // jsPDF's optional HTML renderer must share the modern capture implementation.
        'html2canvas': 'html2canvas-pro'
      }
    },
    server: {
      proxy: {
        '/geo': {
          target: 'http://localhost:3001',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/geo/, '/api/geo')
        }
      }
    },
    build: {
      // The repository is public, so readable stacks in Sentry reveal nothing new.
      sourcemap: true,
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'i18n-vendor': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
            'ui-vendor': ['react-icons'],
            'map-vendor': ['leaflet', 'react-leaflet', 'react-leaflet-cluster', '@turf/turf'],
            'supabase-vendor': ['@supabase/supabase-js'],
            'form-vendor': ['react-hook-form', '@hookform/resolvers', 'zod'],
            'sentry-vendor': ['@sentry/react']
          }
        }
      }
    },
    test: {
      // Use jsdom Storage, not Node's experimental file-backed global.
      execArgv: process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
        ? ['--no-experimental-webstorage'] : [],
      globals: true,
      environment: 'jsdom',
      // Tests also run before every release: never let them see the real project.
      env: { VITE_SUPABASE_URL: 'https://fixture.invalid', VITE_SUPABASE_ANON_KEY: 'fixture', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture' },
      setupFiles: './vitest.setup.js',
      include: ['src/**/*.test.{ts,tsx}'],
      // The contrast test reads the theme colours.
      css: { include: [/app\/styles\/index\.css/] }
    }
  };
});
