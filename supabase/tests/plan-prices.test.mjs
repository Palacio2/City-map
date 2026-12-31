import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

let handler, stripePrices, reads;
globalThis.StripeFixture = class {
  static createFetchHttpClient() { return {}; }
  prices = { retrieve: async id => { reads.push(id); return stripePrices[id]; } };
};
globalThis.Deno = {
  env: { get: name => name.startsWith('STRIPE_PRICE_') ? `price_${name.slice(13).replace('_', '')}` : 'fixture' },
  serve: value => { handler = value; },
};
const bundle = await build({ entryPoints: ['supabase/functions/get-plan-prices/index.ts'], bundle: true, write: false, format: 'esm', platform: 'node',
  plugins: [{ name: 'stripe', setup(b) {
    b.onResolve({ filter: /stripe@/ }, () => ({ path: 'stripe', namespace: 'fixture' }));
    b.onLoad({ filter: /.*/, namespace: 'fixture' }, () => ({ contents: 'export default globalThis.StripeFixture;' }));
  } }] });
const code = Buffer.from(bundle.outputFiles[0].text).toString('base64');
let copy = 0;
const price = (unit_amount, interval) => ({ active: true, unit_amount, currency: 'pln', recurring: { interval, interval_count: 1 }, product: 'prod_city' });
beforeEach(async () => {
  reads = [];
  stripePrices = { price_REALTORMONTH: price(4900, 'month'), price_REALTORYEAR: price(49000, 'year') };
  await import(`data:text/javascript;base64,${code}#${copy++}`); // a fresh worker without cached prices
});
const get = () => handler(new Request('https://fixture.invalid', { method: 'GET' }));

test('returns the amounts charged by Stripe and asks Stripe once per period', async () => {
  const response = await get();
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    month: { amount: 49, currency: 'PLN' },
    year: { amount: 490, currency: 'PLN' },
  });
  await get();
  assert.equal(reads.length, 2);
});
test('an unusable price gives an error instead of a wrong amount, and is not remembered', async t => {
  t.mock.method(console, 'error', () => {});
  for (const wrong of [price(null, 'month'), price(4900, 'year')]) {
    stripePrices.price_REALTORMONTH = wrong;
    assert.equal((await get()).status, 503);
  }
  stripePrices.price_REALTORMONTH = price(4900, 'month');
  assert.equal((await get()).status, 200);
});
