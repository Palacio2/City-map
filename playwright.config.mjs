import { defineConfig, devices } from '@playwright/test';

const PORT = 4179;

/** The built site with a fictitious backend. Set E2E_BROWSER=msedge or chrome to use an installed browser. */
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.spec.mjs',
  outputDir: 'node_modules/.cache/e2e-results',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PORT}`, channel: process.env.E2E_BROWSER || undefined, trace: 'retain-on-failure', locale: 'uk-UA' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: process.env.E2E_BROWSER || undefined } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: process.env.E2E_BROWSER || undefined }, testMatch: '**/pages.spec.mjs' },
  ],
  webServer: {
    command: `vite build --outDir node_modules/.cache/e2e-site --emptyOutDir && vite preview --outDir node_modules/.cache/e2e-site --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    // These win over .env files, so the real project is never built into the tested site.
    env: { VITE_SUPABASE_URL: 'https://fixture.invalid', VITE_SUPABASE_ANON_KEY: 'fixture', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture',
      VITE_API_URL: '', VITE_SENTRY_DSN: '', VITE_GA_ID: '', VITE_CONTACT_TURNSTILE_SITE_KEY: '' },
  },
});
