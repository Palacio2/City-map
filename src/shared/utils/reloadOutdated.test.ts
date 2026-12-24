import { expect, it, vi } from 'vitest';
import { reloadOutdatedTab } from './reloadOutdated';

it('reloads an outdated tab once and shows the error when that did not help', () => {
  const reload = vi.fn();
  const fail = (now: number) => {
    const event = new Event('vite:preloadError', { cancelable: true });
    reloadOutdatedTab(event, now, reload);
    return event.defaultPrevented;
  };
  expect(fail(1_000_000)).toBe(true);
  expect(fail(1_010_000)).toBe(false);
  expect(reload).toHaveBeenCalledTimes(1);
  expect(fail(1_100_000)).toBe(true);
});
