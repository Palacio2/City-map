import type { BillingInterval } from '@shared/planRules';

export interface PaymentRequest {
  action: 'checkout';
  interval: BillingInterval;
  promoCode?: string;
}
export interface PaymentResponse {
  sessionId: string;
  completed: boolean;
  url: string | null;
}
export interface PaymentLocationState {
  interval?: BillingInterval;
}
export type PaymentResult = 'login' | 'unverified' | 'loading' | 'ready' | 'confirmed' | 'pending';
