import { z } from 'zod/mini';
import { callEdge } from '@/shared/api/edgeClient';
import type { BillingHistoryResponse } from '../types';

const BillingHistorySchema = z.object({
  subscriptions: z.array(z.looseObject({
    id: z.string(), created_at: z.string(), amount: z.number(), amount_minor: z.number(), currency: z.string(),
  })),
  count: z.number(),
  incomplete: z._default(z.boolean(), false),
});
const InvoiceSchema = z.object({ url: z.url({ protocol: /^https$/, hostname: /^invoice\.stripe\.com$/ }) });

export const fetchUserBillingHistory = async (page: number, limit: number, signal?: AbortSignal): Promise<BillingHistoryResponse> =>
  BillingHistorySchema.parse(await callEdge('get-billing-history', { body: { page, limit }, signal }));

const billingAction = (action: 'cancel' | 'resume' | 'invoice', subscriptionId: string) =>
  callEdge('process-payment', { body: { action, subscriptionId } });

export const cancelUserSubscription = async (id: string): Promise<void> => { await billingAction('cancel', id); };
export const resumeUserSubscription = async (id: string): Promise<void> => { await billingAction('resume', id); };

/** Address of the Stripe page where the overdue invoice is paid. */
export const fetchUnpaidInvoiceUrl = async (id: string): Promise<string> =>
  InvoiceSchema.parse(await billingAction('invoice', id)).url;
