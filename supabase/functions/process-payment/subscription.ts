import type Stripe from 'npm:stripe@22.6.0';
import { RequestError } from '../_shared/request.ts';
import { CheckoutError, isTerminal } from './checkout.ts';
import { db, knownPrices, reference, stripe } from './context.ts';

/** The Stripe subscription behind a row of this user, after checking that it is really theirs. */
async function ownedSubscription(userId: string, rowId: unknown): Promise<Stripe.Subscription> {
  if (typeof rowId !== 'string' || !/^[0-9a-f-]{36}$/i.test(rowId)) throw new RequestError('Invalid subscription');
  const { data, error } = await db.from('user_subscriptions').select('payment_id').eq('id', rowId).eq('user_id', userId).maybeSingle();
  if (error) throw error;
  const paymentId = data?.payment_id;
  if (!paymentId || !/^SUB_sub_[A-Za-z0-9]+$/.test(paymentId)) throw new RequestError('Subscription not found', 404);
  const sub = await stripe.subscriptions.retrieve(paymentId.slice(4));
  if (
    sub.metadata.user_id !== userId || (sub.metadata.app && sub.metadata.app !== 'city-map') ||
    sub.items.has_more || sub.items.data.length !== 1 ||
    !Object.hasOwn(knownPrices, sub.items.data[0].price.id)
  ) throw new CheckoutError('payment.errors.checkout_owner', 403);
  if (isTerminal(sub.status)) throw new RequestError('Subscription already ended', 409);
  return sub;
}
export async function setCancellation(userId: string, rowId: unknown, cancel: boolean) {
  const sub = await ownedSubscription(userId, rowId);
  const updated = await stripe.subscriptions.update(sub.id, { cancel_at_period_end: cancel });
  const { error } = await db.from('user_subscriptions').update({
    cancel_at: updated.cancel_at ? new Date(updated.cancel_at * 1000).toISOString() : null,
  }).eq('id', String(rowId)).eq('user_id', userId);
  if (error) throw error;
  return { success: true };
}
/** Stripe's own page for the unpaid invoice of this subscription only: the account is shared with another product. */
export async function unpaidInvoiceUrl(userId: string, rowId: unknown) {
  const sub = await ownedSubscription(userId, rowId);
  const invoiceId = reference(sub.latest_invoice);
  const invoice = invoiceId ? await stripe.invoices.retrieve(invoiceId) : null;
  if (!invoice || invoice.status !== 'open' || !invoice.hosted_invoice_url) throw new CheckoutError('payment.errors.no_open_invoice');
  const url = new URL(invoice.hosted_invoice_url);
  if (url.protocol !== 'https:' || url.hostname !== 'invoice.stripe.com') throw new Error('Invalid invoice URL');
  return { url: url.href };
}
