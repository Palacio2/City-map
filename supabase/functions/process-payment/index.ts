import { corsHeaders, json } from '../_shared/http.ts';
import { ROUTES } from '../../../shared/routes.ts';
import { secretKey } from '../_shared/keys.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import type Stripe from 'npm:stripe@22.6.0';
import { PAYMENTS_ENABLED } from '../../../shared/siteConfig.ts';
import { ACTIVE_STATUSES } from '../../../shared/planRules.ts';
import { planPrices, plansByPrice } from '../_shared/planPrices.ts';
import { stripeClient } from '../_shared/stripe.ts';
import { syncDependencies, syncNow } from '../_shared/subscriptionSync.ts';
import { errorDetails } from '../_shared/errorDetails.ts';
import { resolvePromotion } from './promotion.ts';
import {
  assertSessionOwner,
  type Attempt,
  CheckoutError,
  isOverdue,
  isTerminal,
  type Session,
  startCheckout,
} from './checkout.ts';

function required(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error('Missing configuration: ' + name);
  return value;
}
const stripe = stripeClient();
const db = createClient(required('SUPABASE_URL'), secretKey());
const origin = new URL(Deno.env.get('APP_URL') || 'https://city-map-alpha.vercel.app').origin;
if (!origin.startsWith('https://')) throw new Error('APP_URL must use HTTPS');
const prices: Record<string, string> = planPrices();
const knownPrices = plansByPrice();
const reference = (value: string | { id: string } | null): string | null =>
  typeof value === 'string' ? value : value?.id ?? null;
function session(value: Stripe.Checkout.Session): Session {
  return {
    id: value.id,
    status: value.status,
    url: value.url,
    customer: reference(value.customer),
    subscription: reference(value.subscription),
    payment_status: value.payment_status,
    metadata: value.metadata,
    allow_promotion_codes: value.allow_promotion_codes,
  };
}
async function rpc(name: string, args: Record<string, unknown>) {
  const { data, error } = await db.rpc(name, args);
  if (error?.code === 'CM409') throw new CheckoutError('payment.errors.account_closing');
  if (error) throw error;
  return data;
}
function refuseSecondSubscription(status: string) {
  if (isTerminal(status)) return;
  throw new CheckoutError(isOverdue(status) ? 'payment.errors.payment_past_due' : 'payment.errors.already_active');
}
/** The Stripe subscription behind a row of this user, after checking that it is really theirs. */
async function ownedSubscription(userId: string, rowId: unknown): Promise<Stripe.Subscription | Response> {
  if (typeof rowId !== 'string' || !/^[0-9a-f-]{36}$/i.test(rowId)) return json({ error: 'Invalid subscription' }, 400);
  const { data, error } = await db.from('user_subscriptions').select('payment_id').eq('id', rowId).eq('user_id', userId).maybeSingle();
  if (error) throw error;
  if (!data || !/^SUB_sub_[A-Za-z0-9]+$/.test(data.payment_id ?? '')) return json({ error: 'Subscription not found' }, 404);
  const sub = await stripe.subscriptions.retrieve(data.payment_id.slice(4));
  if (
    sub.metadata.user_id !== userId || (sub.metadata.app && sub.metadata.app !== 'city-map') ||
    sub.items.has_more || sub.items.data.length !== 1 ||
    !Object.hasOwn(knownPrices, sub.items.data[0].price.id)
  ) throw new CheckoutError('payment.errors.checkout_owner', 403);
  if (isTerminal(sub.status)) return json({ error: 'Subscription already ended' }, 409);
  return sub;
}
async function setCancellation(userId: string, rowId: unknown, cancel: boolean) {
  const sub = await ownedSubscription(userId, rowId);
  if (sub instanceof Response) return sub;
  const updated = await stripe.subscriptions.update(sub.id, { cancel_at_period_end: cancel });
  const { error } = await db.from('user_subscriptions').update({
    cancel_at: updated.cancel_at ? new Date(updated.cancel_at * 1000).toISOString() : null,
  }).eq('id', rowId).eq('user_id', userId);
  if (error) throw error;
  return json({ success: true });
}
/** Stripe's own page for the unpaid invoice of this subscription only: the account is shared with another product. */
async function unpaidInvoiceUrl(userId: string, rowId: unknown) {
  const sub = await ownedSubscription(userId, rowId);
  if (sub instanceof Response) return sub;
  const invoiceId = reference(sub.latest_invoice);
  const invoice = invoiceId ? await stripe.invoices.retrieve(invoiceId) : null;
  if (!invoice || invoice.status !== 'open' || !invoice.hosted_invoice_url) throw new CheckoutError('payment.errors.no_open_invoice');
  const url = new URL(invoice.hosted_invoice_url);
  if (url.protocol !== 'https:' || url.hostname !== 'invoice.stripe.com') throw new Error('Invalid invoice URL');
  return json({ url: url.href });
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
      ACTIVE_STATUSES.includes(row.status) && Date.parse(row.ends_at) > Date.now()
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
const deps = {
  now: () => Date.now(),
  claim: (userId: string, plan: string, price: string, promotion: string | null) =>
    rpc('claim_billing_checkout', { p_user_id: userId, p_plan: plan, p_price: price, p_promotion: promotion }),
  save: (
    attempt: Attempt,
    patch: { customer?: string; session?: string; plan?: string; price?: string; promotion?: string | null },
  ) =>
    rpc('save_billing_checkout', {
      p_user_id: attempt.user_id,
      p_token: attempt.lease_token,
      p_customer: patch.customer ?? null,
      p_session: patch.session ?? null,
      p_reset_plan: patch.plan ?? null,
      p_reset_price: patch.price ?? null,
      p_reset_promotion: patch.promotion ?? null,
    }),
  release: async (attempt: Attempt) => {
    await rpc('release_billing_checkout', {
      p_user_id: attempt.user_id,
      p_token: attempt.lease_token,
    });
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
Deno.serve(async (req: Request) => {
  let action = 'unknown';
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const auth = req.headers.get('Authorization');
    if (!auth?.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401);
    const { data: { user }, error: authError } = await db.auth.getUser(auth.slice(7));
    if (authError || !user) return json({ error: 'Unauthorized' }, 401);
    const text = await req.text();
    if (text.length > 4096) return json({ error: 'Invalid request' }, 413);
    let body: Record<string, unknown>;
    try {
      body = JSON.parse(text);
      if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
    } catch {
      return json({ error: 'Invalid request' }, 400);
    }
    if (['status', 'cancel', 'resume', 'invoice', 'checkout'].includes(String(body.action))) action = String(body.action);
    if (body.action === 'status') {
      if (typeof body.sessionId !== 'string' || !/^cs_[A-Za-z0-9_]+$/.test(body.sessionId)) {
        return json({ error: 'Invalid session' }, 400);
      }
      const { data, error } = await db.from('billing_checkout_state').select('customer_id').eq(
        'user_id',
        user.id,
      ).maybeSingle();
      if (error) throw error;
      if (!data?.customer_id) throw new CheckoutError('payment.errors.checkout_owner', 403);
      const value = session(await stripe.checkout.sessions.retrieve(body.sessionId));
      assertSessionOwner(value, user.id, data.customer_id);
      const confirmed = value.status === 'complete' && ['paid', 'no_payment_required'].includes(value.payment_status);
      let access = false;
      if (confirmed && value.subscription) {
        // Do the work of the webhook at once; if it is already running, the page asks again.
        const synced = await syncNow(syncDependencies(stripe, db), value.subscription);
        access = synced.state === 'done' && ACTIVE_STATUSES.includes(synced.record?.status ?? '');
      }
      return json({ sessionId: value.id, status: value.status, paymentStatus: value.payment_status, confirmed, access });
    }
    if (body.action === 'cancel') return await setCancellation(user.id, body.subscriptionId, true);
    if (body.action === 'resume') return await setCancellation(user.id, body.subscriptionId, false);
    if (body.action === 'invoice') return await unpaidInvoiceUrl(user.id, body.subscriptionId);
    // Reject the retired automatic PaymentIntent contract before any Stripe write.
    if (
      body.action !== 'checkout' || typeof body.planKey !== 'string' ||
      !Object.hasOwn(prices, body.planKey)
    ) return json({ error: 'payment.errors.invalid_request' }, 400);
    // Cancelling and checking an earlier payment stay available above.
    if (!PAYMENTS_ENABLED) return json({ error: 'payment.errors.payments_disabled' }, 403);
    if ('promotionId' in body || 'discounts' in body || 'coupon' in body) return json({ error: 'payment.errors.invalid_request' }, 400);
    const promotion = await resolvePromotion(stripe, body.promoCode, prices[body.planKey],
      Object.values(prices));
    return json(await startCheckout(deps, user.id, body.planKey, prices[body.planKey], promotion));
  } catch (error) {
    if (error instanceof CheckoutError) return json({ error: error.code }, error.status);
    console.error('Payment operation failed', { action, ...errorDetails(error) });
    return json({ error: 'payment.errors.create_failed' }, 503);
  }
});
