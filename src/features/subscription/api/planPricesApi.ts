import { PAID_PLANS, type PaidPlan } from '@shared/planRules';
import { callEdge } from '@/shared/api/edgeClient';

export interface PlanPrice {
  amount: number;
  currency: string;
  interval: string;
}

/** The amounts Stripe charges; the site itself keeps no prices. */
export const fetchPlanPrices = async (): Promise<Record<PaidPlan, PlanPrice>> => {
  const data = await callEdge('get-plan-prices', { method: 'GET' }) as Record<PaidPlan, PlanPrice> | null;
  if (!data || PAID_PLANS.some(plan => !Number.isFinite(data[plan]?.amount) || !data[plan].currency)) {
    throw new Error('Invalid plan prices');
  }
  return data;
};
