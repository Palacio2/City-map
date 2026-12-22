import { beforeEach, expect, it, vi } from 'vitest';
import { fetchSubscriptionStatus } from './subscriptionApi';

const sdk = vi.hoisted(() => ({ getSession: vi.fn(), invoke: vi.fn() }));
vi.mock('@/shared/api/supabaseClient', () => ({
  supabase: { auth: { getSession: sdk.getSession }, functions: { invoke: sdk.invoke } },
}));

beforeEach(() => {
  vi.clearAllMocks();
  sdk.getSession.mockResolvedValue({ data: { session: { access_token: 'token' } }, error: null });
});

it.each([
  { data: null, error: new Error('Failed to send a request') },
  { data: { error: 'Internal server error' }, error: null },
  { data: null, error: null },
])('rejects instead of reporting a free plan for %o', async response => {
  sdk.invoke.mockResolvedValue(response);
  await expect(fetchSubscriptionStatus()).rejects.toThrow();
});

it('returns the free plan to a guest without calling the server', async () => {
  sdk.getSession.mockResolvedValue({ data: { session: null }, error: null });
  expect((await fetchSubscriptionStatus()).plan).toBe('free');
  expect(sdk.invoke).not.toHaveBeenCalled();
});
