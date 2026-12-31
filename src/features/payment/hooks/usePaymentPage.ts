import { useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import { isBillingInterval } from '@shared/planRules';
import type { PaymentLocationState, PaymentResponse } from '../types';
import { useCheckout } from './useCheckout';

export const usePaymentPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const requested = (state as PaymentLocationState | null)?.interval;
  const interval = isBillingInterval(requested) ? requested : undefined;
  const [promoCode, setPromoCode] = useState('');

  const openCheckout = useCallback((result: PaymentResponse) => {
    if (result.completed) {
      navigate(ROUTES.paymentSuccess + '?session_id=' + encodeURIComponent(result.sessionId));
    } else if (result.url) window.location.assign(result.url);
  }, [navigate]);

  const { start, isLoading, error } = useCheckout(interval, openCheckout, promoCode);

  return {
    interval,
    promoCode,
    changePromoCode: (value: string) => setPromoCode(value.toUpperCase()),
    start,
    goBack: () => navigate(ROUTES.subscription),
    isLoading,
    error,
  };
};
