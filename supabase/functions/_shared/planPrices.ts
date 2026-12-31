import { BILLING_INTERVALS, type BillingInterval, type PaidPlan } from '../../../shared/planRules.ts';

const isPriceId = (value: string) => /^price_[A-Za-z0-9]+$/.test(value);

/** Stripe price id of the realtor plan for every billing interval, from the function secrets. */
export function planPrices(): Record<BillingInterval, string> {
  const prices = BILLING_INTERVALS.map(interval => [interval, Deno.env.get('STRIPE_PRICE_REALTOR_' + interval.toUpperCase()) ?? ''] as const);
  if (prices.some(([, price]) => !isPriceId(price)) || new Set(prices.map(([, price]) => price)).size !== prices.length) {
    throw new Error('Invalid Stripe price configuration');
  }
  return Object.fromEntries(prices) as Record<BillingInterval, string>;
}

/**
 * Which plan a Stripe price buys. New sales use only the current prices, but people who
 * subscribed earlier keep the old one, so before changing a price add the old id to
 * STRIPE_PREVIOUS_PRICES_REALTOR (comma separated).
 */
export function plansByPrice(): Record<string, PaidPlan> {
  const previous = (Deno.env.get('STRIPE_PREVIOUS_PRICES_REALTOR') ?? '').split(',').map(id => id.trim()).filter(Boolean);
  const plans: Record<string, PaidPlan> = {};
  for (const price of [...Object.values(planPrices()), ...previous]) {
    if (!isPriceId(price) || Object.hasOwn(plans, price)) throw new Error('Invalid Stripe price configuration');
    plans[price] = 'realtor';
  }
  return plans;
}
