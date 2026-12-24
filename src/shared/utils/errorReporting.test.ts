import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const sdk = vi.hoisted(() => ({ init: vi.fn(), captureException: vi.fn() }));
vi.mock('@sentry/react', () => sdk);

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.stubEnv('MODE', 'production');
  vi.stubEnv('VITE_SENTRY_DSN', 'https://fixture.invalid/1');
});
afterEach(() => vi.unstubAllEnvs());

it('sends an error that happened before the library was loaded, without personal data', async () => {
  const { startErrorReporting } = await import('./errorReporting');
  startErrorReporting();
  expect(sdk.init).not.toHaveBeenCalled();
  const error = new Error('early');
  window.dispatchEvent(new ErrorEvent('error', { error }));
  await vi.waitFor(() => expect(sdk.captureException).toHaveBeenCalledWith(error), { timeout: 3000 });
  const { beforeSend } = sdk.init.mock.calls[0][0];
  expect(beforeSend({ user: { email: 'x' }, request: { url: 'x' }, breadcrumbs: [1] })).toEqual({ breadcrumbs: [] });
});

it('loads nothing without an address to report to', async () => {
  vi.stubEnv('VITE_SENTRY_DSN', '');
  const { reportError } = await import('./errorReporting');
  reportError(new Error('x'));
  await new Promise(resolve => setTimeout(resolve, 20));
  expect(sdk.init).not.toHaveBeenCalled();
});
