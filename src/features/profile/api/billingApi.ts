import { supabase } from '@/shared/api/supabaseClient';
import type { BillingHistoryResponse } from '../types';

export const fetchUserBillingHistory = async (page: number, limit: number, signal?: AbortSignal): Promise<BillingHistoryResponse> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Unauthorized');

  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-billing-history`, {
    method: 'POST',
    signal,
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ page, limit })
  });

  // A gateway failure may answer with HTML instead of JSON.
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'Failed to fetch billing history');

  return data;
};

export const cancelUserSubscription = async (subscriptionId: string): Promise<void> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Unauthorized');

  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/process-payment`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ action: 'cancel', subscriptionId })
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'Failed to cancel subscription');
};
