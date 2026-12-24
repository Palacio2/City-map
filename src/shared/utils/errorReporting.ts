type Sentry = typeof import('@sentry/react');

let loading: Promise<Sentry | null> | null = null;

async function load(): Promise<Sentry | null> {
  try {
    const Sentry = await import('@sentry/react');
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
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
    return Sentry;
  } catch {
    // An ad blocker or a lost connection: the site works without reports.
    return null;
  }
}

const sentry = () => {
  if (import.meta.env.MODE !== 'production' || !import.meta.env.VITE_SENTRY_DSN) return Promise.resolve(null);
  return loading ??= load();
};

export function reportError(error: unknown, extra?: Record<string, unknown>): void {
  void sentry().then(client => client?.captureException(error, { extra }));
}

/** The library is downloaded after the first screen; errors that happen before that are kept and sent then. */
export function startErrorReporting(): void {
  const early: unknown[] = [];
  const onError = (event: ErrorEvent) => { early.push(event.error ?? event.message); };
  const onRejection = (event: PromiseRejectionEvent) => { early.push(event.reason); };
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);

  const start = () => void sentry().then(client => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);
    for (const error of early) client?.captureException(error);
  });
  const whenIdle = () => { if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 5000 }); else setTimeout(start, 1000); };
  if (document.readyState === 'complete') whenIdle();
  else window.addEventListener('load', whenIdle, { once: true });
}
