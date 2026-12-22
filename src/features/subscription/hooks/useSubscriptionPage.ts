import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import type { PlanName } from '@shared/planRules';
import { useSubscription } from '../context/useSubscription';

export const useSubscriptionPage = () => {
  const { subscription, isLoading, isFree } = useSubscription();
  const navigate = useNavigate();
  const [chosenPlan, setChosenPlan] = useState<PlanName | null>(null);

  const hasActivePaidSubscription = !isFree;
  // The status loads after the first render, so the default follows it until the user picks a plan.
  const selectedPlan = chosenPlan ?? (hasActivePaidSubscription ? subscription.plan : 'premium');

  const handlePlanSelection = useCallback(() => {
    if (hasActivePaidSubscription || selectedPlan === 'free') return;
    navigate(ROUTES.payment, { state: { planKey: selectedPlan } });
  }, [hasActivePaidSubscription, selectedPlan, navigate]);

  return {
    isLoading,
    selectedPlan,
    setSelectedPlan: setChosenPlan,
    isThisPlanActive: subscription.plan === selectedPlan && !subscription.isExpired,
    hasActivePaidSubscription,
    handlePlanSelection
  };
};
