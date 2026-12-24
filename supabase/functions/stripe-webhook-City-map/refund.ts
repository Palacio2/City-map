import type Stripe from 'npm:stripe@22.6.0';
import { subscriptionRecord } from '../_shared/stripeSubscription.ts';
import type { SyncDependencies } from '../_shared/subscriptionSync.ts';

const reference = (value: string | { id: string } | null | undefined) => typeof value === 'string' ? value : value?.id ?? null;

/**
 * Money back means access back. The Stripe account is shared with another product, so the
 * subscription is cancelled only after it is proven to be a City-map one, and only when the
 * returned payment is its latest: a refund for an old month does not end the current one.
 */
export async function endRefundedSubscription(
  stripe: Stripe, deps: Pick<SyncDependencies, 'prices' | 'owner'>, paymentIntentId: string,
): Promise<string | null> {
  const payments = await stripe.invoicePayments.list({ payment: { type: 'payment_intent', payment_intent: paymentIntentId }, limit: 1 });
  const invoiceId = reference(payments.data[0]?.invoice);
  if (!invoiceId) return null;
  const invoice = await stripe.invoices.retrieve(invoiceId);
  const subscriptionId = reference(invoice.parent?.subscription_details?.subscription);
  if (!subscriptionId) return null;
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  if (!subscriptionRecord(subscription, deps.prices, await deps.owner(subscriptionId))) return null;
  if (reference(subscription.latest_invoice) === invoiceId && !['canceled', 'incomplete_expired'].includes(subscription.status)) {
    await stripe.subscriptions.cancel(subscriptionId, { invoice_now: false, prorate: false });
  }
  return subscriptionId;
}
