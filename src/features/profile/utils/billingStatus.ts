const PAID = ['paid', 'active'];
const FAILED = ['cancelled', 'canceled', 'incomplete_expired', 'incomplete', 'unpaid', 'past_due'];

export type BillingTone = 'success' | 'danger' | 'neutral';

export const getBillingTone = (status: string): BillingTone => {
  if (PAID.includes(status)) return 'success';
  return FAILED.includes(status) ? 'danger' : 'neutral';
};
