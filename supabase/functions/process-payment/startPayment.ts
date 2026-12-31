import { ROUTES } from '../../../shared/routes.ts';
import { PAYMENTS_ENABLED } from '../../../shared/siteConfig.ts';
import { ACTIVE_STATUSES, isBillingInterval, type PaidPlan } from '../../../shared/planRules.ts';
import { nullable } from '../_shared/dbTypes.ts';
import { RequestError } from '../_shared/request.ts';
import { type Attempt, type CheckoutDependencies, CheckoutError, isOverdue, isTerminal, startCheckout } from './checkout.ts';
import { db, origin, prices, stripe } from './context.ts';
import { resolvePromotion } from './promotion.ts';
import { session } from './session.ts';

const PLAN: PaidPlan = 'realtor';

async function saved<T>(query: PromiseLike<{ data: T; error: { code?: string } | null }>) {
  const { data, error } = await query;
  if (error?.code === 'CM409') throw new CheckoutError('payment.errors.account_closing');
  if (error) throw error;
  return data;
}
function refuseSecondSubscription(status: string) {
  if (isTerminal(status)) return;
  throw new CheckoutError(isOverdue(status) ? 'payment.errors.payment_past_due' : 'payment.errors.already_active');
}
async function ensureNoExistingSubscription(userId: string, customerId: string | null) {
  const { data, error } = await db.from('user_subscriptions').select('payment_id,status,ends_at')
    .eq('user_id', userId).limit(101);
  if (error) throw error;
  if (!data || data.length > 100) throw new CheckoutError('payment.errors.checkout_reconciliation');
  for (const row of data) {
    if (typeof row.payment_id === 'string' && /^SUB_sub_[A-Za-z0-9]+$/.test(row.payment_id)) {
      const sub = await stripe.subscriptions.retrieve(row.payment_id.slice(4));
      refuseSecondSubscription(sub.status);
    } else if (
      ACTIVE_STATUSES.includes(row.status) && Date.parse(row.ends_at ?? '') > Date.now()
    ) throw new CheckoutError('payment.errors.already_active');
  }
  if (customerId) {
    const customer = await stripe.customers.retrieve(customerId);
    if (
      customer.deleted || customer.metadata.app !== 'city-map' ||
      customer.metadata.user_id !== userId
    ) throw new CheckoutError('payment.errors.checkout_owner', 403);
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'all',
      limit: 100,
    });
    if (subscriptions.has_more) throw new CheckoutError('payment.errors.checkout_reconciliation');
    for (const sub of subscriptions.data) refuseSecondSubscription(sub.status);
  }
}
const deps: CheckoutDependencies = {
  now: () => Date.now(),
  claim: async (userId: string, plan: string, price: string, promotion: string | null) =>
    await saved(db.rpc('claim_billing_checkout', { p_user_id: userId, p_plan: plan, p_price: price, p_promotion: nullable(promotion) })) as unknown as Attempt | { busy: true },
  save: async (
    attempt: Attempt,
    patch: { customer?: string; session?: string; plan?: string; price?: string; promotion?: string | null },
  ) =>
    await saved(db.rpc('save_billing_checkout', {
      p_user_id: attempt.user_id,
      p_token: attempt.lease_token,
      p_customer: nullable(patch.customer ?? null),
      p_session: nullable(patch.session ?? null),
      p_reset_plan: nullable(patch.plan ?? null),
      p_reset_price: nullable(patch.price ?? null),
      p_reset_promotion: nullable(patch.promotion ?? null),
    })) as unknown as Attempt,
  release: async (attempt: Attempt) => {
    await saved(db.rpc('release_billing_checkout', { p_user_id: attempt.user_id, p_token: attempt.lease_token }));
  },
  ensureNoExistingSubscription,
  createCustomer: async (userId: string, key: string) =>
    (await stripe.customers.create({ metadata: { app: 'city-map', user_id: userId } }, {
      idempotencyKey: key,
    })).id,
  retrieveSession: async (id: string) => session(await stripe.checkout.sessions.retrieve(id)),
  expireSession: async (id: string) => session(await stripe.checkout.sessions.expire(id)),
  subscriptionStatus: async (id: string) => (await stripe.subscriptions.retrieve(id)).status,
  findSession: async (a: Attempt) => {
    const sessions = await stripe.checkout.sessions.list({ customer: a.customer_id!, limit: 100 });
    const found = sessions.data.find((value) => value.metadata?.attempt_id === a.attempt_id);
    if (!found && sessions.has_more) throw new CheckoutError('payment.errors.checkout_reconciliation');
    return found ? session(found) : null;
  },
  isRejection: (error: unknown) => [400, 402, 403, 404].includes((error as { statusCode?: number } | null)?.statusCode ?? 0),
  createSession: async (a: Attempt) =>
    session(
      await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer: a.customer_id!,
        line_items: [{ price: a.price_id, quantity: 1 }],
        ...(a.promotion_id ? { discounts: [{ promotion_code: a.promotion_id }] } : { allow_promotion_codes: false }),
        client_reference_id: a.user_id,
        metadata: { app: 'city-map', user_id: a.user_id, attempt_id: a.attempt_id },
        subscription_data: {
          metadata: { app: 'city-map', user_id: a.user_id, plan_key: a.plan_key },
        },
        expires_at: Math.floor(Date.parse(a.attempt_created_at) / 1000) + 23 * 3600,
        success_url: origin + ROUTES.paymentSuccess + '?session_id={CHECKOUT_SESSION_ID}',
        cancel_url: origin + ROUTES.subscription,
        integration_identifier: 'city-map-checkout-qmvkdztr',
      }, { idempotencyKey: 'city-map:checkout:' + a.attempt_id }),
    ),
};

export async function startPayment(userId: string, body: Record<string, unknown>) {
  if (!isBillingInterval(body.interval)) throw new RequestError('payment.errors.invalid_request');
  if (!PAYMENTS_ENABLED) throw new RequestError('payment.errors.payments_disabled', 403);
  if ('promotionId' in body || 'discounts' in body || 'coupon' in body) throw new RequestError('payment.errors.invalid_request');
  const price = prices[body.interval];
  const promotion = await resolvePromotion(stripe, body.promoCode, price, Object.values(prices));
  return startCheckout(deps, userId, PLAN, price, promotion);
}
