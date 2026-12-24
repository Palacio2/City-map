import { PAID_PLANS, type PaidPlan } from '../../../shared/planRules.ts';

/** Stripe price id of every paid plan, from the function secrets. */
export function planPrices(): Record<PaidPlan, string> {
  const prices = PAID_PLANS.map(plan => [plan, Deno.env.get('STRIPE_PRICE_' + plan.toUpperCase()) ?? ''] as const);
  if (prices.some(([, price]) => !/^price_[A-Za-z0-9]+$/.test(price)) || new Set(prices.map(([, price]) => price)).size !== prices.length) {
    throw new Error('Invalid Stripe price configuration');
  }
  return Object.fromEntries(prices) as Record<PaidPlan, string>;
}

/**
 * Which plan a Stripe price buys. New sales use only the current price, but people who
 * subscribed earlier keep the old one, so before changing a price add the old id to
 * STRIPE_PREVIOUS_PRICES_<PLAN> (comma separated).
 */
export function plansByPrice(): Record<string, PaidPlan> {
  const plans: Record<string, PaidPlan> = {};
  for (const [plan, current] of Object.entries(planPrices()) as [PaidPlan, string][]) {
    const previous = (Deno.env.get('STRIPE_PREVIOUS_PRICES_' + plan.toUpperCase()) ?? '').split(',').map(id => id.trim()).filter(Boolean);
    for (const price of [current, ...previous]) {
      if (!/^price_[A-Za-z0-9]+$/.test(price) || Object.hasOwn(plans, price)) throw new Error('Invalid Stripe price configuration');
      plans[price] = plan;
    }
  }
  return plans;
}
