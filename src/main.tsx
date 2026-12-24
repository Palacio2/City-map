import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/app/App';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import '@/app/styles/index.css';
import '@/shared/i18n/i18n';
import * as Sentry from '@sentry/react';
import { reloadOutdatedTab } from '@/shared/utils/reloadOutdated';
import { GlobalErrorBoundary } from '@/shared/components/GlobalErrorBoundary';

window.addEventListener('vite:preloadError', event => reloadOutdatedTab(event));

if (import.meta.env.MODE === 'production') {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN || "",
    release: import.meta.env.VITE_VERCEL_GIT_COMMIT_SHA,
    environment: import.meta.env.VITE_VERCEL_ENV || 'production',
    tracesSampleRate: 0,
    // Reports of errors only: no request for every visit.
    integrations: integrations => integrations.filter(({ name }) => name !== 'BrowserSession'),
    sendDefaultPii: false,
    beforeSend(event) {
      delete event.user;
      delete event.request;
      event.breadcrumbs = [];
      return event;
    },
  });
}


const container = document.getElementById("root");

if (!container) {
  throw new Error("Root element not found. Check your index.html");
}

const root = createRoot(container);

root.render(
  <React.StrictMode>
    <GlobalErrorBoundary>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </GlobalErrorBoundary>
  </React.StrictMode>
);
