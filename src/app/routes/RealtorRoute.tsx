import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ROUTES } from '@shared/routes';
import { LoadError } from '@/shared/ui/LoadError';
import { useSubscription } from '@/features/subscription/context/useSubscription';

/** Pages of the paid realtor plan. */
export default function RealtorRoute({ children }: { readonly children: ReactNode }) {
  const { isLoading, isRealtor, subscription, updateSubscription } = useSubscription();

  if (isLoading) {
    return null;
  }

  if (!isRealtor) {
    // An unknown plan is not a free plan: do not offer a customer what is already paid for.
    if (subscription.billingUnavailable) return <LoadError onRetry={() => void updateSubscription()} />;
    return <Navigate to={ROUTES.subscription} replace />;
  }

  return <>{children}</>;
}
