import { PAID_PLANS, type PaidPlan } from '../../../shared/planRules.ts';

/** Stripe price id of every paid plan, from the function secrets. */
export function planPrices(): Record<PaidPlan, string> {
  const prices = PAID_PLANS.map(plan => [plan, Deno.env.get('STRIPE_PRICE_' + plan.toUpperCase()) ?? ''] as const);
  if (prices.some(([, price]) => !/^price_[A-Za-z0-9]+$/.test(price)) || new Set(prices.map(([, price]) => price)).size !== prices.length) {
    throw new Error('Invalid Stripe price configuration');
  }
  return Object.fromEntries(prices) as Record<PaidPlan, string>;
}

/** The same table the other way round: which plan a Stripe price buys. */
export const plansByPrice = (): Record<string, PaidPlan> =>
  Object.fromEntries(Object.entries(planPrices()).map(([plan, price]) => [price, plan as PaidPlan]));
