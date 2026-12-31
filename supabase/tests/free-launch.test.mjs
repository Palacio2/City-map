import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { PAYMENTS_ENABLED, SELLER, CONTACTS } from '../../shared/siteConfig.ts';
import { paymentsMode } from './lib/site-mode.mjs';

const user = '11111111-1111-4111-8111-111111111111';
let calls, accepted, handler;
globalThis.freeLaunch = {
  createClient: (_url, key) => ({
    auth: { getUser: async () => ({ data: { user: globalThis.freeLaunch.user }, error: null }) },
    from: table => { calls.push(table); throw new Error('billing must not be read: ' + table); },
    rpc: async (name, args) => { calls.push([key, name, args]); return { data: accepted, error: null }; },
  }),
  Stripe: class { constructor() { return new Proxy({}, { get: () => { throw new Error('Stripe must not be called'); } }); } static createFetchHttpClient() { return {}; } },
};
globalThis.Deno = { serve: value => { handler = value; }, env: { get: name => ({
  SUPABASE_URL: 'https://fixture.invalid', SUPABASE_SECRET_KEY: 'sb_secret_fixture', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture',
  STRIPE_SECRET_KEY: 'fixture', APP_URL: 'https://fixture.invalid' })[name] ?? (name.startsWith('STRIPE_PRICE_') ? 'price_' + name.slice(13).replace('_', '') : undefined) } };

async function load(entry) {
  const bundle = await build({ entryPoints: [entry], bundle: true, write: false, platform: 'node', format: 'esm', plugins: [paymentsMode(false), {
    name: 'fixture', setup(b) {
      b.onResolve({ filter: /^npm:/ }, ({ path }) => ({ path, namespace: 'fixture' }));
      b.onLoad({ filter: /.*/, namespace: 'fixture' }, ({ path }) => ({ contents: path.startsWith('npm:stripe')
        ? 'export default globalThis.freeLaunch.Stripe;' : 'export const createClient=globalThis.freeLaunch.createClient;' }));
    } }] });
  return import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
}
const { getUserAccess } = await load('supabase/functions/_shared/security.ts');
await load('supabase/functions/process-payment/index.ts');
const payment = handler;
await load('supabase/functions/join-early-access/index.ts');
const join = handler;

beforeEach(() => { calls = []; accepted = true; globalThis.freeLaunch.user = { id: user }; });
const post = (target, body, token) => target(new Request('https://fixture.invalid', { method: 'POST',
  headers: token ? { Authorization: 'Bearer ' + token } : {}, body: JSON.stringify(body) }));
const signup = { email: ' Reader@Example.PL ', plan: 'realtor', note: ' Більше міст ', language: 'pl', consent_accepted: true, website: '' };

test('the free launch opens every feature to signed-in users only', async () => {
  const request = header => new Request('https://fixture.invalid', { headers: header ? { Authorization: header } : {} });
  assert.deepEqual(await getUserAccess(request('Bearer token')), { isGuest: false, isRealtor: true });
  assert.equal((await getUserAccess(request())).isGuest, true);
  globalThis.freeLaunch.user = null;
  await assert.rejects(getUserAccess(request('Bearer forged')), { status: 401 });
  assert.equal((await getUserAccess(request('Bearer sb_publishable_fixture'))).isGuest, true);
  assert.deepEqual(calls, []);
});
test('checkout is refused on the server before any Stripe or database call', async () => {
  const response = await post(payment, { action: 'checkout', interval: 'month' }, 'token');
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { error: 'payment.errors.payments_disabled' });
  assert.deepEqual(calls, []);
});
test('an email is saved with normalized values and the verified account only', async () => {
  assert.equal((await post(join, { ...signup, user_id: 'forged' }, 'token')).status, 200);
  assert.deepEqual(calls, [['sb_secret_fixture', 'join_early_access',
    { p_email: 'reader@example.pl', p_user: user, p_plan: 'realtor', p_note: 'Більше міст', p_language: 'pl' }]]);
  calls = [];
  assert.equal((await post(join, signup)).status, 200);
  assert.equal(calls[0][2].p_user, null);
});
test('invalid sign-ups and automatic form fillers store nothing', async () => {
  for (const patch of [{ email: 'nope' }, { email: 'a'.repeat(250) + '@b.pl' }, { consent_accepted: false }, { plan: 'free' }, { plan: 'premium' }, { note: 'x'.repeat(1001) }]) {
    assert.equal((await post(join, { ...signup, ...patch })).status, 400);
  }
  assert.equal((await post(join, { ...signup, website: 'https://spam.invalid' })).status, 200);
  assert.deepEqual(calls, []);
});
test('the sign-up limit is reported, not hidden', async () => {
  accepted = false;
  assert.equal((await post(join, signup)).status, 429);
});
test('site configuration is complete for the selected mode', () => {
  assert.match(CONTACTS.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  assert.match(CONTACTS.phone, /^\+[\d ]{9,}$/);
  assert.ok(SELLER.name);
  if (PAYMENTS_ENABLED) assert.ok(SELLER.address, 'SELLER.address is required before payments are switched on, see docs/POSTPONED.uk.md');
});
