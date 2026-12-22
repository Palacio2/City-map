import { useContext } from 'react';
import type { SubscriptionContextType } from '../types';
import { SubscriptionContext } from './SubscriptionContext';

export const useSubscription = (): SubscriptionContextType => {
  const context = useContext(SubscriptionContext);
  if (!context) throw new Error('useSubscription must be used within a SubscriptionProvider');
  return context;
};
