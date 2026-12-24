import React from 'react';
import { createRoot } from 'react-dom/client';
import App from '@/app/App';
import { ThemeProvider } from '@/shared/theme/ThemeProvider';
import '@/app/styles/index.css';
import '@/shared/i18n/i18n';
import { isLoadingInAdvance, preloadPages } from '@/app/routes/preloadPages';
import { startErrorReporting } from '@/shared/utils/errorReporting';
import { reloadOutdatedTab } from '@/shared/utils/reloadOutdated';
import { GlobalErrorBoundary } from '@/shared/components/GlobalErrorBoundary';

window.addEventListener('vite:preloadError', event => { if (!isLoadingInAdvance()) reloadOutdatedTab(event); });

startErrorReporting();
preloadPages();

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
