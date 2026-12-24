import type { PaidPlan } from '@shared/planRules';
import { edgeRes } from '@/shared/api/edgeClient';

export interface EarlyAccessSignup {
  readonly email: string;
  readonly plan: PaidPlan | null;
  readonly note: string;
  readonly language: string;
  readonly website: string;
}

export const joinEarlyAccess = async (signup: EarlyAccessSignup): Promise<void> => {
  await edgeRes('join-early-access', { ...signup, consent_accepted: true });
};
