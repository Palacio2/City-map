import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const user = '11111111-1111-4111-8111-111111111111';
let handler, rows, stripeSub, stripeDown, calls, env;
globalThis.syncFixture = {
  Stripe: class {
    static createFetchHttpClient() { return {}; }
    subscriptions = { retrieve: async id => { calls.push(['retrieve', id]); if (stripeDown) throw new Error('down'); return stripeSub; }, cancel: async id => { calls.push(['cancel', id]); } };
    invoicePayments = { list: async () => ({ data: [{ invoice: 'in_last' }] }) };
    invoices = { retrieve: async () => ({ parent: { subscription_details: { subscription: 'sub_one' } } }) };
  },
  createClient: () => ({
    auth: { getUser: async () => ({ data: { user: { id: user } }, error: null }) },
    from: () => { const q = { select: () => q, eq: () => q, in: () => q, limit: async () => ({ data: structuredClone(rows), error: null }) }; return q; },
    rpc: async (name, args) => {
      calls.push([name]);
      if (name === 'claim_stripe_webhook') { assert.match(args.p_event_id, /^evt_[A-Za-z0-9]+$/); return { data: { state: 'claimed', token: 't' }, error: null }; }
      if (name === 'billing_subscription_owner') return { data: user, error: null };
      if (name === 'finish_stripe_webhook') rows = [{ id: 'row', ...args.p_record }];
      return { data: null, error: null };
    },
  }),
};
globalThis.Deno = { serve: value => { handler = value; }, env: { get: name => env[name] } };
async function load(entry) {
  const bundle = await build({ entryPoints: [entry], bundle: true, write: false, format: 'esm', platform: 'node', plugins: [{ name: 'fixture', setup(b) {
    b.onResolve({ filter: /^npm:/ }, ({ path }) => ({ path, namespace: 'fixture' }));
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, ({ path }) => ({ contents: path.startsWith('npm:stripe')
      ? 'export default globalThis.syncFixture.Stripe;' : 'export const createClient=globalThis.syncFixture.createClient;' }));
  } }] });
  return import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
}
env = { SUPABASE_URL: 'https://fixture.invalid', SUPABASE_SECRET_KEY: 'sb_secret_fixture', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_fixture', STRIPE_SECRET_KEY: 'sk_test_fixture',
  STRIPE_PRICE_WEEKLY: 'price_week', STRIPE_PRICE_PREMIUM: 'price_new', STRIPE_PRICE_REALTOR: 'price_agent' };
await load('supabase/functions/get-subscription-status/index.ts');
const status = async () => (await handler(new Request('https://fixture.invalid', { headers: { Authorization: 'Bearer token' } }))).json();
const { endRefundedSubscription } = await load('supabase/functions/stripe-webhook-City-map/refund.ts');
const { plansByPrice } = await load('supabase/functions/_shared/planPrices.ts');
const day = 86400;
beforeEach(() => {
  calls = []; stripeDown = false; delete env.STRIPE_PREVIOUS_PRICES_PREMIUM;
  const now = Math.floor(Date.now() / 1000);
  stripeSub = { id: 'sub_one', livemode: false, status: 'active', latest_invoice: 'in_last', metadata: { app: 'city-map', user_id: user },
    items: { data: [{ price: { id: 'price_new' }, current_period_start: now - day, current_period_end: now + 29 * day }] } };
  rows = [{ id: 'row', plan_name: 'premium', status: 'active', payment_id: 'SUB_sub_one', starts_at: '2026-01-01', ends_at: '2026-02-01' }];
});

test('a lost renewal event is made good when the person opens the site', async () => {
  const result = await status();
  assert.equal(result.plan, 'premium');
  assert.ok(Date.parse(result.expiresAt) > Date.now());
  calls = [];
  await status();
  assert.deepEqual(calls, []);
});
test('without Stripe nothing is opened and the page still works', async t => {
  t.mock.method(console, 'error', () => {});
  stripeDown = true;
  assert.equal((await status()).plan, 'free');
});
test('an earlier price still belongs to its plan, an unknown one does not', async () => {
  stripeSub.items.data[0].price.id = 'price_old';
  assert.equal(Object.hasOwn(plansByPrice(), 'price_old'), false);
  env.STRIPE_PREVIOUS_PRICES_PREMIUM = ' price_old ';
  assert.equal(plansByPrice().price_old, 'premium');
  assert.equal((await status()).plan, 'premium');
  env.STRIPE_PREVIOUS_PRICES_PREMIUM = 'price_agent';
  assert.throws(() => plansByPrice(), /Invalid Stripe price/);
});
test('a full refund cancels only a City-map subscription and only for its latest payment', async () => {
  const end = () => endRefundedSubscription(new globalThis.syncFixture.Stripe(), { prices: { price_new: 'premium' }, owner: async () => null }, 'pi_one');
  assert.equal(await end(), 'sub_one');
  assert.deepEqual(calls.at(-1), ['cancel', 'sub_one']);
  calls = []; stripeSub.latest_invoice = 'in_newer';
  assert.equal(await end(), 'sub_one');
  assert.equal(calls.some(([name]) => name === 'cancel'), false);
  stripeSub.metadata = { app: 'other' }; stripeSub.items.data[0].price.id = 'price_foreign';
  assert.equal(await end(), null);
  assert.equal(calls.some(([name]) => name === 'cancel'), false);
});
