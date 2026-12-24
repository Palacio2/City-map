/** Plans, their limits and what each of them opens. The site and the Edge Functions import this file. */
export const PAID_PLANS = ['weekly', 'premium', 'realtor'] as const;
export type PaidPlan = typeof PAID_PLANS[number];
export type PlanName = 'free' | PaidPlan;

/** Plans an administrator can give as a gift; manage_manual_gift in the database accepts the same ones. */
export const GIFT_PLANS = ['premium', 'realtor'] as const satisfies readonly PaidPlan[];

export const FREE_LIMITS = { districts: 5, filters: 2, categories: ['medicine', 'transport', 'commerce'] } as const;

export const MAX_COMPARED_DISTRICTS = 4;

export const isPaidPlan = (plan: unknown): plan is PaidPlan => PAID_PLANS.includes(plan as PaidPlan);

/** A higher number opens more: free 0, weekly 1, premium 2, realtor 3. */
export const planRank = (plan: unknown): number => PAID_PLANS.indexOf(plan as PaidPlan) + 1;

/** Subscription statuses that open paid content. */
export const ACTIVE_STATUSES: readonly string[] = ['active', 'trialing'];
/** Statuses of a paid subscription that Stripe can still charge for. */
export const RENEWABLE_STATUSES: readonly string[] = [...ACTIVE_STATUSES, 'past_due', 'unpaid', 'paused', 'incomplete'];

export type CrimeRisk = 'low' | 'medium' | 'high';
export const CRIME_RISKS: readonly CrimeRisk[] = ['low', 'medium', 'high'];
/** The crime level is 0-10; the filter and every label on the site use these limits. */
export const getCrimeRisk = (level: number): CrimeRisk => level < 4 ? 'low' : level < 7 ? 'medium' : 'high';

/** For prices and distances a filter means "not more than", for other numbers "not less than". */
export const isUpperLimitFilter = (field: string): boolean => ['price', 'cost', 'distance'].some(word => field.includes(word));

/** Which filter values count towards FREE_LIMITS.filters. */
export const isFilterActive = (value: unknown): boolean =>
  value !== undefined && value !== null && value !== '' && value !== false && value !== 'any';
