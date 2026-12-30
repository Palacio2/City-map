/// <reference types="vitest" />
import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';
import { firstScreen } from './scripts/vite-first-screen.ts';
import { singleIcons } from './scripts/vite-single-icons.ts';
import { SITE_URL } from './shared/siteConfig.ts';

const REQUIRED = [['VITE_SUPABASE_URL'], ['VITE_SUPABASE_PUBLISHABLE_KEY', 'VITE_SUPABASE_ANON_KEY']];

/** Without these the site would build and then show an empty page. */
function checkVariables(mode: string) {
  const variables = loadEnv(mode, process.cwd(), 'VITE_');
  const missing = REQUIRED.filter(names => !names.some(name => variables[name]));
  if (missing.length) throw new Error(`Missing variables, see .env.example: ${missing.map(names => names.join(' or ')).join(', ')}`);
  return variables;
}

/** `vite preview` answers with the headers of the hosting, so the browser tests notice a rule that breaks the site. */
function hostingHeaders(supabaseUrl: string | undefined) {
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  return Object.fromEntries(headers.filter(rule => rule.source === '/(.*)').flatMap(rule => rule.headers).map(({ key, value }) =>
    [key, supabaseUrl ? value.replace('connect-src', `connect-src ${new URL(supabaseUrl).origin} ${new URL(supabaseUrl).origin.replace(/^http/, 'ws')}`) : value]));
}

export default defineConfig(({ command, mode, isPreview }) => {
  const variables = command === 'build' ? checkVariables(mode) : loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [
      singleIcons(),
      tailwindcss(),
      react(),
      tsconfigPaths(),
      { name: 'site-url', transformIndexHtml: html => html.replaceAll('__SITE_URL__', SITE_URL) },
      firstScreen()
    ],
    resolve: {
      alias: {
        // jsPDF's optional HTML renderer must share the modern capture implementation.
        'html2canvas': 'html2canvas-pro'
      }
    },
    preview: isPreview ? { headers: hostingHeaders(variables.VITE_SUPABASE_URL) } : undefined,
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
          // Icons and small helpers join a neighbour instead of becoming dozens of tiny files.
          experimentalMinChunkSize: 4000,
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'i18n-vendor': ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
            'map-vendor': ['leaflet', 'react-leaflet', 'react-leaflet-cluster', '@turf/turf'],
            'supabase-vendor': ['@supabase/auth-js', '@supabase/functions-js', '@supabase/postgrest-js'],
            'form-vendor': ['react-hook-form', '@hookform/resolvers']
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
