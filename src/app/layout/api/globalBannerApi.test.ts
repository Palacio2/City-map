import { expect, it, vi } from 'vitest';
import { subscribeToGlobalBanner } from './globalBannerApi';

const { channel, removeChannel } = vi.hoisted(() => {
  const subscription = { on: vi.fn(), subscribe: vi.fn() };
  subscription.on.mockReturnValue(subscription);
  subscription.subscribe.mockReturnValue(subscription);
  return { channel: vi.fn((_name: string) => subscription), removeChannel: vi.fn() };
});
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { channel, removeChannel } }));

it('does not reuse the name of a channel that may still be leaving', () => {
  subscribeToGlobalBanner(() => {})();
  subscribeToGlobalBanner(() => {});
  expect(removeChannel).toHaveBeenCalledOnce();
  expect(channel.mock.calls[0][0]).not.toBe(channel.mock.calls[1][0]);
});
