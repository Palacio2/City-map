import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/features/auth/context/useAuth';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { fetchCheckoutStatus } from '../api/paymentApi';
import type { PaymentResult } from '../types';

/** The bank and Stripe may need a moment; ask again for a while instead of leaving the person to reload. */
const POLL_MS = 3000;
const POLL_LIMIT_MS = 30_000;

export const usePaymentResult = (): PaymentResult => {
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { updateSubscription } = useSubscription();
  const id = params.get('session_id') ?? '';
  const [startedAt] = useState(Date.now);
  const isValidId = /^cs_[A-Za-z0-9_]+$/.test(id);

  const { data, isLoading, error } = useQuery({
    queryKey: ['checkoutStatus', user?.id, id],
    queryFn: ({ signal }) => fetchCheckoutStatus(id, signal),
    enabled: !!user && isValidId,
    retry: 1,
    staleTime: 0,
    refetchInterval: ({ state }) => state.data?.access || state.data?.status === 'expired'
      || state.error || Date.now() - startedAt > POLL_LIMIT_MS ? false : POLL_MS,
  });

  // The flag alone is not trusted: the session itself must be complete and settled.
  const isConfirmed = data?.confirmed === true && data.status === 'complete' &&
    ['paid', 'no_payment_required'].includes(data.paymentStatus);

  useEffect(() => {
    if (isConfirmed) void updateSubscription();
  }, [isConfirmed, data?.access, updateSubscription]);

  if (!user) return 'login';
  if (!isValidId || error) return 'unverified';
  if (isLoading) return 'loading';
  if (!isConfirmed) return 'pending';
  return data.access ? 'ready' : 'confirmed';
};
