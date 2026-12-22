import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { PlanName } from '@shared/planRules';
import { fetchPlanPrices } from '../api/planPricesApi';

/** Price text of a plan, for example "8,99 € / міс", or an empty string until it is known. */
export const usePlanPrice = (plan: PlanName | undefined): string => {
  const { t, i18n } = useTranslation('db');
  const { data } = useQuery({ queryKey: ['planPrices'], queryFn: fetchPlanPrices, staleTime: 10 * 60 * 1000 });
  if (!data || !plan) return '';

  const format = (amount: number, currency: string) =>
    new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);
  if (plan === 'free') return format(0, data.premium.currency);
  const { amount, currency, interval } = data[plan];
  return `${format(amount, currency)} / ${t(`subscription.interval.${interval}`)}`;
};
