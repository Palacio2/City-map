/** The plans: a free account opens all district data, the paid realtor plan adds the work tools. The site and the Edge Functions import this file. */
export const PAID_PLANS = ['realtor'] as const;
export type PaidPlan = typeof PAID_PLANS[number];
export type PlanName = 'free' | PaidPlan;

/** How often the realtor plan is paid; the names are the ones Stripe uses. */
export const BILLING_INTERVALS = ['month', 'year'] as const;
export type BillingInterval = typeof BILLING_INTERVALS[number];
export const isBillingInterval = (value: unknown): value is BillingInterval => BILLING_INTERVALS.includes(value as BillingInterval);

/** What a visitor without an account sees. A free account lifts all of it. */
export const GUEST_LIMITS = { districts: 5, filters: 2, categories: ['medicine', 'transport', 'commerce'] } as const;

export const MAX_COMPARED_DISTRICTS = 4;

export const isPaidPlan = (plan: unknown): plan is PaidPlan => PAID_PLANS.includes(plan as PaidPlan);

/** Subscription statuses that open paid content. */
export const ACTIVE_STATUSES: readonly string[] = ['active', 'trialing'];
/** After a declined renewal the access stays open this long, so that the person can pay the invoice. */
export const PAYMENT_GRACE_DAYS = 3;
/** Statuses that can open paid content; `past_due` does it only for PAYMENT_GRACE_DAYS. */
export const ACCESS_STATUSES: readonly string[] = [...ACTIVE_STATUSES, 'past_due'];
/** Statuses of a paid subscription that Stripe can still charge for. */
export const RENEWABLE_STATUSES: readonly string[] = [...ACTIVE_STATUSES, 'past_due', 'unpaid', 'paused', 'incomplete'];

export type CrimeRisk = 'low' | 'medium' | 'high';
export const CRIME_RISKS: readonly CrimeRisk[] = ['low', 'medium', 'high'];
/** The crime level is 0-10; the filter and every label on the site use these limits. */
export const getCrimeRisk = (level: number): CrimeRisk => level < 4 ? 'low' : level < 7 ? 'medium' : 'high';

/** For prices and distances a filter means "not more than", for other numbers "not less than". */
export const isUpperLimitFilter = (field: string): boolean => ['price', 'cost', 'distance'].some(word => field.includes(word));

/** Which filter values count towards GUEST_LIMITS.filters. */
export const isFilterActive = (value: unknown): boolean =>
  value !== undefined && value !== null && value !== '' && value !== false && value !== 'any';
