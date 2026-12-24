import { serverClient } from '../_shared/db.ts';
import { errorDetails } from '../_shared/errorDetails.ts';
import { serveJson } from '../_shared/http.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { collectPages } from '../_shared/pagination.ts';
import { plansByPrice } from '../_shared/planPrices.ts';
import { stripeClient } from '../_shared/stripe.ts';
import { subscriptionRecord } from '../_shared/stripeSubscription.ts';
import { paidInvoice } from './invoice.ts';

serveJson(async req => {
  const token = req.headers.get('Authorization');
  if (!token?.startsWith('Bearer ')) throw new RequestError('Unauthorized', 401);
  const db = serverClient();
  const { data: { user }, error: authError } = await db.auth.getUser(token.slice(7));
  if (authError || !user) throw new RequestError('Unauthorized', 401);
  const { page = 1, limit = 5 } = await readJsonObject(req);
  if (!Number.isSafeInteger(page) || Number(page) < 1 || Number(page) > 2000 || !Number.isSafeInteger(limit) || Number(limit) < 1 || Number(limit) > 50) throw new RequestError('Invalid pagination');
  const links = await collectPages(async (offset, size) => {
    const { data, error } = await db.from('user_subscriptions').select('payment_id').eq('user_id', user.id)
      .like('payment_id', 'SUB_sub_%').order('id').range(offset, offset + size - 1);
    if (error) throw error;
    return data ?? [];
  });
  const ids = [...new Set(links.map(row => row.payment_id ?? '').filter(id => /^SUB_sub_[A-Za-z0-9]+$/.test(id)).map(id => id.slice(4)))];
  if (ids.length > 100) throw new Error('Billing history requires reconciliation');
  if (!ids.length) return { subscriptions: [], count: 0, incomplete: false };
  const stripe = stripeClient();
  const prices = plansByPrice();
  const history = new Map<string, ReturnType<typeof paidInvoice>>();
  let pageReads = 0;
  const readInvoices = async (id: string) => {
    const sub = await stripe.subscriptions.retrieve(id);
    // Match the webhook's price/owner/application validation, including
    // verified local associations for legacy City-Maps subscriptions.
    const verified = subscriptionRecord(sub, prices, user.id);
    if (!verified || verified.user_id !== user.id) throw new Error('Subscription ownership mismatch');
    const items: ReturnType<typeof paidInvoice>[] = [];
    let cursor: string | undefined;
    for (;;) {
      if (++pageReads > 100) throw new Error('Billing history exceeds safe size');
      const invoices = await stripe.invoices.list({ subscription: id, status: 'paid', limit: 100, ...(cursor ? { starting_after: cursor } : {}) });
      for (const invoice of invoices.data) items.push(paidInvoice(invoice, id, sub.customer, prices));
      if (!invoices.has_more) return items;
      const next = invoices.data.at(-1)?.id;
      if (!next || next === cursor) throw new Error('Invalid invoice pagination');
      cursor = next;
    }
  };
  // One damaged subscription must not hide the payments of the others; the page is told that something is missing.
  let failed = 0;
  for (const id of ids) {
    try {
      for (const item of await readInvoices(id)) history.set(item.id, item);
    } catch (error) {
      if (++failed === ids.length) throw error;
      console.error('Subscription invoices unavailable', errorDetails(error));
    }
  }
  const ordered = [...history.values()].sort((a,b) => b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id));
  const start = (Number(page) - 1) * Number(limit);
  return { subscriptions: ordered.slice(start, start + Number(limit)), count: ordered.length, incomplete: failed > 0 };
}, { unavailable: 'Billing history unavailable' });
