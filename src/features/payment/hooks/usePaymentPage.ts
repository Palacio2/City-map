import { useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isPaidPlan } from '@/features/subscription/config/subscriptionPlans';
import type { PaymentLocationState, PaymentResponse } from '../types';
import { useCheckout } from './useCheckout';

export const usePaymentPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const requestedPlan = (state as PaymentLocationState | null)?.planKey;
  const planKey = isPaidPlan(requestedPlan) ? requestedPlan : undefined;
  const [promoCode, setPromoCode] = useState('');

  const openCheckout = useCallback((result: PaymentResponse) => {
    if (result.completed) {
      navigate('/payment-success?session_id=' + encodeURIComponent(result.sessionId));
    } else if (result.url) window.location.assign(result.url);
  }, [navigate]);

  const { start, isLoading, error } = useCheckout(planKey, openCheckout, promoCode);

  return {
    planKey,
    promoCode,
    changePromoCode: (value: string) => setPromoCode(value.toUpperCase()),
    start,
    goBack: () => navigate('/subscription'),
    isLoading,
    error,
  };
};
