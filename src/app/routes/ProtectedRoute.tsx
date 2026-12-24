import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ROUTES } from '@shared/routes';
import { LoadError } from '@/shared/ui/LoadError';
import { useSubscription } from '@/features/subscription/context/useSubscription';

interface ProtectedRouteProps {
  readonly children: ReactNode;
  readonly requiredPlan?: 'premium' | 'realtor';
}

export default function ProtectedRoute({ children, requiredPlan = 'premium' }: ProtectedRouteProps) {
  const { isLoading, isPremium, isRealtor, subscription, updateSubscription } = useSubscription();

  if (isLoading) {
    return null;
  }

  const isAllowed = requiredPlan === 'realtor' ? isRealtor : isPremium;
  if (!isAllowed) {
    // An unknown plan is not a free plan: do not offer a customer what is already paid for.
    if (subscription.billingUnavailable) return <LoadError onRetry={() => void updateSubscription()} />;
    return <Navigate to={ROUTES.subscription} replace />;
  }

  return <>{children}</>;
}
