import { supabase } from '@/shared/api/supabaseClient';
import { normalizeSubscription } from '../utils/subscriptionAccess';
import type { SubscriptionData } from '../types';

export const FREE_PLAN_DATA: SubscriptionData = normalizeSubscription(null);

/** Throws when the status cannot be read, so a failed request is never mistaken for a free plan. */
export const fetchSubscriptionStatus = async (): Promise<SubscriptionData> => {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!session) return FREE_PLAN_DATA;

  const { data, error } = await supabase.functions.invoke('get-subscription-status');
  if (error) throw error;
  if (!data || data.error) throw new Error('Subscription status unavailable');

  return normalizeSubscription(data);
};
