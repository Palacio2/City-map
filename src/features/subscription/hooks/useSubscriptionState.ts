import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchSubscriptionStatus, FREE_PLAN_DATA } from '../api/subscriptionApi';
import { subscribeToSubscriptionChanges } from '../api/subscriptionRealtime';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';
import { isPaidPlan } from '@shared/planRules';
import type { SubscriptionContextType } from '../types';
import { normalizeSubscription } from '../utils/subscriptionAccess';

// Browser timers have a signed 32-bit delay limit; longer periods are rechecked.
const MAX_TIMER_DELAY_MS = 2_147_483_647;

export const useSubscriptionState = (userId: string | undefined): SubscriptionContextType => {
  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['user_subscription', userId],
    queryFn: fetchSubscriptionStatus,
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
  });

  // A failed refresh keeps the last confirmed plan; its expiry is still enforced below.
  const rawSubscription = useMemo(() => {
    const known = data ?? FREE_PLAN_DATA;
    return isError ? { ...known, billingUnavailable: true } : known;
  }, [data, isError]);

  const [now, setNow] = useState(Date.now);
  const subscription = useMemo(
    () => normalizeSubscription(rawSubscription, Math.max(now, Date.now())),
    [rawSubscription, now]
  );

  const updateSubscription = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['user_subscription', userId] });
  }, [queryClient, userId]);

  useEffect(() => {
    const expiry = Date.parse(rawSubscription.expiresAt ?? '');
    if (!Number.isFinite(expiry) || expiry <= now) return;
    const timer = setTimeout(() => {
      setNow(Date.now());
      if (Date.now() >= expiry) void updateSubscription();
    }, Math.min(Math.max(0, expiry - Date.now()), MAX_TIMER_DELAY_MS));
    return () => clearTimeout(timer);
  }, [rawSubscription.expiresAt, now, updateSubscription]);

  useEffect(() => {
    // Without payments a plan changes nothing, so no connection is held open for every visitor.
    if (!userId || !PAYMENTS_ENABLED) return;
    return subscribeToSubscriptionChanges(userId, () => { void updateSubscription(); });
  }, [userId, updateSubscription]);

  return useMemo<SubscriptionContextType>(() => {
    // Without payments a signed-in user has every feature, whatever the billing status says.
    const openAccess = !PAYMENTS_ENABLED && Boolean(userId);
    const isPremium = openAccess || (isPaidPlan(subscription.plan) && !subscription.isExpired);
    return {
      subscription,
      isLoading: isLoading && !openAccess,
      hasFeature: (feature: string) => openAccess || Boolean(subscription.features?.includes(feature)),
      isPremium,
      isRealtor: openAccess || (subscription.plan === 'realtor' && isPremium),
      isFree: !isPremium,
      updateSubscription,
      getFeatureKeys: () => subscription.features || []
    };
  }, [subscription, isLoading, updateSubscription, userId]);
};
