import { expect, it, vi } from 'vitest';
import { adminTranslationsApi } from './adminTranslationsApi';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/supabaseClient', () => ({ supabase: { functions: { invoke } } }));

it('deletes every key although the server accepts only 999 per request', async () => {
  invoke.mockResolvedValue({ data: { success: true }, error: null });
  const keys = Array.from({ length: 1000 }, (_, i) => `key.${i}`);
  await adminTranslationsApi.deleteMany(keys);
  const sent = invoke.mock.calls.map(([, options]) => options.body.payload.keys);
  expect(sent.map(batch => batch.length)).toEqual([999, 1]);
  expect(sent.flat()).toEqual(keys);
});
