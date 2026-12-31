import { afterEach, expect, it, vi } from 'vitest';
import { readAsDataUrl } from './readAsDataUrl';

afterEach(() => vi.unstubAllGlobals());

it('returns an uploaded picture as it is, without a request that the security headers would block', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  expect(await readAsDataUrl('data:image/png;base64,AA')).toBe('data:image/png;base64,AA');
  expect(await readAsDataUrl(null)).toBeNull();
  expect(fetch).not.toHaveBeenCalled();
});
