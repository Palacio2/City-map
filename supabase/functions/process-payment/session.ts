import type Stripe from 'npm:stripe@22.6.0';
import { ACTIVE_STATUSES } from '../../../shared/planRules.ts';
import { RequestError } from '../_shared/request.ts';
import { syncDependencies, syncNow } from '../_shared/subscriptionSync.ts';
import { assertSessionOwner, CheckoutError, type Session } from './checkout.ts';
import { db, reference, stripe } from './context.ts';

export function session(value: Stripe.Checkout.Session): Session {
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

/** What the page shows after the return from Stripe. */
export async function checkoutStatus(userId: string, sessionId: unknown) {
  if (typeof sessionId !== 'string' || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) throw new RequestError('Invalid session');
  const { data, error } = await db.from('billing_checkout_state').select('customer_id').eq('user_id', userId).maybeSingle();
  if (error) throw error;
  if (!data?.customer_id) throw new CheckoutError('payment.errors.checkout_owner', 403);
  const value = session(await stripe.checkout.sessions.retrieve(sessionId));
  assertSessionOwner(value, userId, data.customer_id);
  const confirmed = value.status === 'complete' && ['paid', 'no_payment_required'].includes(value.payment_status);
  let access = false;
  if (confirmed && value.subscription) {
    // Do the work of the webhook at once; if it is already running, the page asks again.
    const synced = await syncNow(syncDependencies(stripe, db), value.subscription);
    access = synced.state === 'done' && ACTIVE_STATUSES.includes(synced.record?.status ?? '');
  }
  return { sessionId: value.id, status: value.status, paymentStatus: value.payment_status, confirmed, access };
}
