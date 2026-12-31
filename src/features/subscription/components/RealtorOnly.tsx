import type { ReactNode } from 'react';
import { useSubscription } from '../context/useSubscription';
import { SubscriptionLock } from './SubscriptionLock';

/** Tools of the realtor plan; everyone else sees a lock that leads to the plans. */
export const RealtorOnly = ({ children }: { readonly children: ReactNode }) =>
  useSubscription().isRealtor ? <>{children}</> : <SubscriptionLock />;
