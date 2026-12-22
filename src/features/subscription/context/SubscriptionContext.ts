import { createContext } from 'react';
import type { SubscriptionContextType } from '../types';

export const SubscriptionContext = createContext<SubscriptionContextType | null>(null);
