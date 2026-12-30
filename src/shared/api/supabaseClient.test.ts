import { beforeEach, expect, it, vi } from 'vitest';

const env = vi.hoisted(() => ({ VITE_SUPABASE_URL: 'https://fixture.invalid', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture' }));
vi.mock('@/shared/config/env', () => ({ env }));

const STORAGE = 'sb-fixture-auth-token';
const sent: { url: string; headers: Headers }[] = [];
const signIn = () => localStorage.setItem(STORAGE, JSON.stringify({
  access_token: 'person', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: 'u' },
}));
const load = async () => (await import('./supabaseClient')).supabase;

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  sent.length = 0;
  env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture';
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    sent.push({ url: String(input), headers: new Headers(init?.headers) });
    return Response.json([]);
  });
});

it('sends the saved session to the database and to functions', async () => {
  signIn();
  const supabase = await load();
  await supabase.from('countries').select('name');
  await supabase.functions.invoke('get-districts', { body: {} });
  expect(sent.map(({ url }) => new URL(url).pathname)).toEqual(['/rest/v1/countries', '/functions/v1/get-districts']);
  for (const { headers } of sent) {
    expect(headers.get('apikey')).toBe('sb_publishable_fixture');
    expect(headers.get('authorization')).toBe('Bearer person');
  }
});

it('a guest never sends the publishable key to functions as a session', async () => {
  const supabase = await load();
  await supabase.functions.invoke('get-districts', { body: {} });
  await supabase.from('countries').select('name');
  expect(sent.map(({ headers }) => headers.get('authorization'))).toEqual([null, 'Bearer sb_publishable_fixture']);
});

it('an old key is a token of its own', async () => {
  env.VITE_SUPABASE_PUBLISHABLE_KEY = 'old.anonymous.token';
  await (await load()).functions.invoke('get-districts', { body: {} });
  expect(sent[0].headers.get('authorization')).toBe('Bearer old.anonymous.token');
});
