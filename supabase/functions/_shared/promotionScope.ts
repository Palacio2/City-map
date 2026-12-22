import { RequestError } from './request.ts';
import type Stripe from 'npm:stripe@22.6.0';

export class PromoError extends RequestError {}
/** Products of the City-map plans, read from their prices, so they need no separate setting. */
export async function planProducts(stripe: Stripe, priceIds: string[]): Promise<string[]> {
  const prices = await Promise.all(priceIds.map(id => stripe.prices.retrieve(id)));
  return [...new Set(prices.map(({ product }) => typeof product === 'string' ? product : product.id))];
}
export function ownsPromo(promo: Stripe.PromotionCode, coupon: Stripe.Coupon, products: string[]) {
  const scope = coupon.applies_to?.products;
  return promo.metadata?.app === 'city-map' && coupon.metadata?.app === 'city-map'
    && !!scope?.length && scope.every(id => products.includes(id));
}
/** Stripe leaves `applies_to` out unless it is requested, so the coupon is always read here and never taken from a list. */
export async function couponFor(stripe: Stripe, promo: Stripe.PromotionCode): Promise<Stripe.Coupon> {
  const coupon = promo.promotion.coupon;
  if (promo.promotion.type !== 'coupon' || !coupon) throw new PromoError('Unsupported promotion', 404);
  return await stripe.coupons.retrieve(typeof coupon === 'string' ? coupon : coupon.id, { expand: ['applies_to'] });
}
