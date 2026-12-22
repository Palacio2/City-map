import { PAID_PLANS, type PaidPlan } from '@shared/planRules';
import { supabase } from '@/shared/api/supabaseClient';

export interface PlanPrice {
  amount: number;
  currency: string;
  interval: string;
}

/** The amounts Stripe charges; the site itself keeps no prices. */
export const fetchPlanPrices = async (): Promise<Record<PaidPlan, PlanPrice>> => {
  const { data, error } = await supabase.functions.invoke<Record<PaidPlan, PlanPrice>>('get-plan-prices', { method: 'GET' });
  if (error) throw error;
  if (!data || PAID_PLANS.some(plan => !Number.isFinite(data[plan]?.amount) || !data[plan].currency)) {
    throw new Error('Invalid plan prices');
  }
  return data;
};
