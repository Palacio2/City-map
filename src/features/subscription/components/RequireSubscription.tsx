import { useSubscription } from '../context/useSubscription';
import type { RequireSubscriptionProps } from '../types';
import { SubscriptionLock } from './SubscriptionLock';

export const RequireSubscription = ({
  allowedPlans = [],
  requirePremium = false,
  children,
  fallback = null,
  showLockFallback = false
}: RequireSubscriptionProps) => {
  const { subscription, isFree, isRealtor } = useSubscription();

  const isRestricted = requirePremium || allowedPlans.length > 0;
  const hasAccess = !isRestricted || isRealtor || (!isFree && (requirePremium || allowedPlans.includes(subscription.plan)));

  if (hasAccess) return <>{children}</>;
  return showLockFallback ? <SubscriptionLock /> : <>{fallback}</>;
};
