import type { IconType } from 'react-icons';
import type { BillingInterval, PaidPlan, PlanName } from '@shared/planRules';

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
  isRealtor: boolean;
  /** Not signed in: sees a preview of the districts and filters. */
  isGuest: boolean;
  updateSubscription: () => Promise<void>;
}

export interface PlanSelectorProps {
  readonly selectedPlan: PlanName;
  readonly onSelectPlan: (plan: PlanName) => void;
}

export interface PlanDetailsCardProps {
  readonly selectedPlan: PlanName;
  readonly interval: BillingInterval;
  readonly onIntervalChange: (interval: BillingInterval) => void;
  readonly isThisPlanActive: boolean;
  readonly hasActivePaidSubscription: boolean;
  readonly onPlanSelection: () => void;
}
