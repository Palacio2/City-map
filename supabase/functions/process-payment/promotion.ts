import type Stripe from 'npm:stripe@22.6.0';
import { couponFor, ownsPromo, planProducts } from '../_shared/promotionScope.ts';
import { CheckoutError } from './checkout.ts';

export async function resolvePromotion(stripe: Stripe, input: unknown, priceId: string,
  planPriceIds: string[]): Promise<string | null> {
  if (input === undefined || input === '') return null;
  const invalid = () => new CheckoutError('payment.errors.invalid_promo', 400);
  if (typeof input !== 'string' || !/^[A-Za-z0-9]{1,64}$/.test(input)) throw invalid();
  const page = await stripe.promotionCodes.list({ code: input, active: true, limit: 2 });
  // Customer-specific duplicate codes are deliberately unsupported in this checkout.
  if (page.has_more || page.data.length !== 1) throw invalid();
  const promo = page.data[0];
  if (!promo.active || promo.code.toUpperCase() !== input.toUpperCase()
    || promo.promotion.type !== 'coupon' || promo.customer
    || (promo.expires_at !== null && promo.expires_at <= Date.now() / 1000)
    || (promo.max_redemptions !== null && promo.times_redeemed >= promo.max_redemptions)) throw invalid();
  const coupon = await couponFor(stripe, promo);
  const [products, price] = await Promise.all([planProducts(stripe, planPriceIds), stripe.prices.retrieve(priceId)]);
  if (!coupon.valid || !ownsPromo(promo, coupon, products)) throw invalid();
  const product = typeof price.product === 'string' ? price.product : price.product.id;
  if (!price.active || !coupon.applies_to?.products.includes(product)) throw invalid();
  return promo.id;
}
