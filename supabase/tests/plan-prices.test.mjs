import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

let handler, stripePrices, reads;
globalThis.StripeFixture = class {
  static createFetchHttpClient() { return {}; }
  prices = { retrieve: async id => { reads.push(id); return stripePrices[id]; } };
};
globalThis.Deno = {
  env: { get: name => name.startsWith('STRIPE_PRICE_') ? `price_${name.slice(13)}` : 'fixture' },
  serve: value => { handler = value; },
};
const bundle = await build({ entryPoints: ['supabase/functions/get-plan-prices/index.ts'], bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'stripe', setup(b) {
    b.onResolve({ filter: /stripe@/ }, () => ({ path: 'stripe', namespace: 'fixture' }));
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export default globalThis.StripeFixture;' }));
  } }] });
const code = Buffer.from(bundle.outputFiles[0].text).toString('base64');
let copy = 0;
const price = (unit_amount, interval) => ({ active: true, unit_amount, currency: 'eur', recurring: { interval, interval_count: 1 }, product: 'prod_city' });
beforeEach(async () => {
  reads = [];
  stripePrices = Object.fromEntries(['WEEKLY', 'PREMIUM', 'REALTOR'].map((name, i) => [`price_${name}`, price([299, 899, 2900][i], i ? 'month' : 'week')]));
  await import(`data:text/javascript;base64,${code}#${copy++}`); // a fresh worker without cached prices
});
const get = () => handler(new Request('https://fixture.invalid', { method: 'GET' }));

test('returns the amounts charged by Stripe and asks Stripe once per plan', async () => {
  const response = await get();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    weekly: { amount: 2.99, currency: 'EUR', interval: 'week' },
    premium: { amount: 8.99, currency: 'EUR', interval: 'month' },
    realtor: { amount: 29, currency: 'EUR', interval: 'month' },
  });
  await get();
  assert.equal(reads.length, 3);
});
test('an unusable price gives an error instead of a wrong amount, and is not remembered', async t => {
  t.mock.method(console, 'error', () => {});
  stripePrices.price_REALTOR = { ...price(null, 'month') };
  assert.equal((await get()).status, 503);
  stripePrices.price_REALTOR = price(2900, 'month');
  assert.equal((await get()).status, 200);
});
