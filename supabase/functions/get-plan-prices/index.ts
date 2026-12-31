import { stripeCurrencyDivisor } from '../../../shared/billingCurrency.ts';
import { json, serveJson } from '../_shared/http.ts';
import { planPrices } from '../_shared/planPrices.ts';
import { stripeClient } from '../_shared/stripe.ts';

const CACHE_SECONDS = 600;
let cached: { until: number; body: unknown } | undefined;

async function loadPrices() {
  const stripe = stripeClient();
  return Object.fromEntries(await Promise.all(Object.entries(planPrices()).map(async ([interval, id]) => {
    const { unit_amount, currency, recurring } = await stripe.prices.retrieve(id);
    if (unit_amount === null || recurring?.interval !== interval || recurring.interval_count !== 1) throw new Error('Unsupported price: ' + interval);
    const code = currency.toUpperCase();
    return [interval, { amount: unit_amount / stripeCurrencyDivisor(code), currency: code }];
  })));
}

/** Public prices of the realtor plan, monthly and yearly, exactly as Stripe charges them, so the site never repeats an amount. */
serveJson(async () => {
  if (!cached || cached.until < Date.now()) cached = { body: await loadPrices(), until: Date.now() + CACHE_SECONDS * 1000 };
  return json(cached.body, 200, { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` });
}, { methods: ['GET', 'POST'], unavailable: 'Prices unavailable' });
