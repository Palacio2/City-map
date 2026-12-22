import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

export interface PlanConfig {
  name: string;
  icon: IconType;
  features: string[];
  disabledFeatures: string[];
}

export interface SubscriptionData {
  billingUnavailable?: boolean;
  id?: string | null;
  source?: 'paid' | 'gift' | null;
  paidSubscriptions?: PaidSubscription[];
  plan: string;
  isExpired?: boolean;
  expiresAt?: string | null;
  cancel_at?: string | null;
  status?: string;
  features?: string[];
  [key: string]: unknown;
}

export interface PaidSubscription {
  id: string;
  plan: string;
  status: string;
  expiresAt: string | null;
  cancel_at: string | null;
}

export interface SubscriptionContextType {
  subscription: SubscriptionData;
  isLoading: boolean;
  hasFeature: (feature: string) => boolean;
  isPremium: boolean;
  isRealtor: boolean;
  isFree: boolean;
  updateSubscription: () => Promise<void>;
  getFeatureKeys: () => string[];
}

export interface PlanSelectorProps {
  readonly selectedPlan: string;
  readonly onSelectPlan: (plan: string) => void;
}

export interface PlanDetailsCardProps {
  readonly selectedPlan: string;
  readonly isThisPlanActive: boolean;
  readonly hasActivePaidSubscription: boolean;
  readonly onPlanSelection: () => void;
}

export interface RequireSubscriptionProps {
  readonly allowedPlans?: string[]; // e.g. ['realtor', 'investor']
  readonly requirePremium?: boolean; // if true, any paid plan works
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
  readonly showLockFallback?: boolean;
}
