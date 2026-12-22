import { createContext } from 'react';
import type { SubscriptionContextType } from '../types';

export const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

// Temporary shim for importers of the old single-file module.
export { SubscriptionProvider } from './SubscriptionProvider';
export { useSubscription } from './useSubscription';
