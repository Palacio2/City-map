import { BILLING_INTERVALS, type BillingInterval } from '@shared/planRules';
import { callEdge } from '@/shared/api/edgeClient';

export interface PlanPrice {
  amount: number;
  currency: string;
}

/** The amounts Stripe charges for the realtor plan; the site itself keeps no prices. */
export const fetchPlanPrices = async (): Promise<Record<BillingInterval, PlanPrice>> => {
  const data = await callEdge('get-plan-prices', { method: 'GET' }) as Record<BillingInterval, PlanPrice> | null;
  if (!data || BILLING_INTERVALS.some(interval => !Number.isFinite(data[interval]?.amount) || !data[interval].currency)) {
    throw new Error('Invalid plan prices');
  }
  return data;
};
