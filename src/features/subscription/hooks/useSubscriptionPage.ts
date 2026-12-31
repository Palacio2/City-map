import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import type { BillingInterval, PlanName } from '@shared/planRules';
import { useSubscription } from '../context/useSubscription';

export const useSubscriptionPage = () => {
  const { subscription, isLoading, isRealtor } = useSubscription();
  const navigate = useNavigate();
  const [chosenPlan, setChosenPlan] = useState<PlanName | null>(null);
  const [interval, setInterval] = useState<BillingInterval>('month');

  const hasActivePaidSubscription = isRealtor;
  const selectedPlan = chosenPlan ?? 'realtor';

  const handlePlanSelection = useCallback(() => {
    if (hasActivePaidSubscription || selectedPlan === 'free') return;
    navigate(ROUTES.payment, { state: { interval } });
  }, [hasActivePaidSubscription, selectedPlan, interval, navigate]);

  return {
    isLoading,
    selectedPlan,
    setSelectedPlan: setChosenPlan,
    interval,
    setInterval,
    isThisPlanActive: subscription.plan === selectedPlan && !subscription.isExpired,
    hasActivePaidSubscription,
    handlePlanSelection
  };
};
