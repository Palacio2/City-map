import { ACCESS_STATUSES, isPaidPlan, PAYMENT_GRACE_DAYS, RENEWABLE_STATUSES, type PlanName } from '../../../shared/planRules.ts';

export interface SubscriptionRow {
  id: string;
  plan_name: string;
  status: string;
  payment_id: string | null;
  starts_at?: string | null;
  ends_at: string | null;
  cancel_at?: string | null;
}
const source = (row: SubscriptionRow) => /^SUB_sub_[A-Za-z0-9]+$/.test(row.payment_id ?? '')
  ? 'paid' : row.payment_id?.startsWith('GIFT_') ? 'gift' : null;

/** When the row stops opening paid content. A declined renewal has already moved the period, so its grace counts from the start of it. */
function accessEnd(row: SubscriptionRow): number {
  const end = Date.parse(row.ends_at ?? '');
  return row.status === 'past_due' ? Math.min(end, Date.parse(row.starts_at ?? '') + PAYMENT_GRACE_DAYS * 86_400_000) : end;
}

export function subscriptionState(rows: SubscriptionRow[], now = Date.now()) {
  const recognized = rows.filter(row => isPaidPlan(row.plan_name) && source(row));
  const access = recognized.filter(row => ACCESS_STATUSES.includes(row.status)
    && accessEnd(row) > now
    && (!row.starts_at || Date.parse(row.starts_at) <= now))
    .sort((a, b) => accessEnd(b) - accessEnd(a) || a.id.localeCompare(b.id))[0];
  // Billing survives loss of entitlement and is independent of the longest gift/plan.
  const paidSubscriptions = recognized.filter(row => source(row) === 'paid' && RENEWABLE_STATUSES.includes(row.status))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(row => ({ id: row.id, plan: row.plan_name, status: row.status, expiresAt: row.ends_at,
      cancel_at: row.cancel_at ?? null }));
  const expiresAt = access?.status === 'past_due' ? new Date(accessEnd(access)).toISOString() : access?.ends_at ?? null;
  return {
    id: access?.id ?? null, plan: (access?.plan_name ?? 'free') as PlanName,
    // The access itself is open; the failed payment is reported with the paid subscription below.
    status: access?.status === 'trialing' ? 'trialing' : 'active',
    expiresAt, source: access ? source(access) : null,
    paidSubscriptions,
  };
}
