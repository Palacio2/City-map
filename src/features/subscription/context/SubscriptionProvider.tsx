import type { ReactNode } from 'react';
import { useAuth } from '@/features/auth/context/useAuth';
import { useSubscriptionState } from '../hooks/useSubscriptionState';
import { SubscriptionContext } from './SubscriptionContext';

export const SubscriptionProvider = ({ children }: { readonly children: ReactNode }) => {
  const { user } = useAuth();
  const value = useSubscriptionState(user?.id);

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
};
