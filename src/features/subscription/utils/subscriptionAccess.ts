import { ACTIVE_STATUSES, isPaidPlan, planRank, RENEWABLE_STATUSES, type PlanName } from '@shared/planRules';
import { subscriptionPlans } from '../config/subscriptionPlans';
import type { PaidSubscription, SubscriptionData } from '../types';

/** A paid plan also has the features of the cheaper paid ones. */
const featuresOf = (plan: PlanName) => plan === 'free' ? subscriptionPlans.free.features
  : (Object.keys(subscriptionPlans) as PlanName[])
    .filter(key => isPaidPlan(key) && planRank(key) <= planRank(plan))
    .flatMap(key => subscriptionPlans[key].features);

export function normalizeSubscription(value: unknown, now = Date.now()): SubscriptionData {
  const data = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const expiresAt = typeof data.expiresAt === 'string' ? data.expiresAt : null;
  const expiry = expiresAt ? Date.parse(expiresAt) : NaN;
  const { plan } = data;
  const active = isPaidPlan(plan) && ACTIVE_STATUSES.includes(String(data.status))
    && data.isExpired !== true && Number.isFinite(expiry) && expiry > now;
  const effectivePlan = active ? plan : 'free';
  const features = [...new Set(featuresOf(effectivePlan))];
  const uuid = (value: unknown): value is string => typeof value === 'string'
    && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value);
  const date = (value: unknown) => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : null;
  const paidSubscriptions: PaidSubscription[] = [];
  if (Array.isArray(data.paidSubscriptions)) {
    for (const row of data.paidSubscriptions) {
      if (!row || typeof row !== 'object' || !uuid(row.id) || !isPaidPlan(row.plan)
        || !RENEWABLE_STATUSES.includes(row.status)
        || paidSubscriptions.some(item => item.id === row.id)) continue;
      paidSubscriptions.push({ id: row.id, plan: row.plan, status: row.status,
        expiresAt: date(row.expiresAt), cancel_at: date(row.cancel_at) });
    }
  }
  return {
    billingUnavailable: data.billingUnavailable === true,
    id: active && uuid(data.id) ? data.id : null,
    source: active && (data.source === 'gift' || data.source === 'paid') ? data.source : null,
    paidSubscriptions,
    plan: effectivePlan, features, expiresAt: active ? expiresAt : null,
    status: active ? String(data.status) : 'active', isExpired: false,
  };
}
