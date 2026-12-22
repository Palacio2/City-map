import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';
import type { PaidPlan, PlanName } from '@shared/planRules';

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
  plan: PlanName;
  isExpired?: boolean;
  expiresAt?: string | null;
  cancel_at?: string | null;
  status?: string;
  features?: string[];
  [key: string]: unknown;
}

export interface PaidSubscription {
  id: string;
  plan: PaidPlan;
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
  readonly selectedPlan: PlanName;
  readonly onSelectPlan: (plan: PlanName) => void;
}

export interface PlanDetailsCardProps {
  readonly selectedPlan: PlanName;
  readonly isThisPlanActive: boolean;
  readonly hasActivePaidSubscription: boolean;
  readonly onPlanSelection: () => void;
}

export interface RequireSubscriptionProps {
  readonly allowedPlans?: PlanName[];
  readonly requirePremium?: boolean; // if true, any paid plan works
  readonly children: ReactNode;
  readonly fallback?: ReactNode;
  readonly showLockFallback?: boolean;
}
