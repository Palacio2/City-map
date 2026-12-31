import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { BillingInterval } from '@shared/planRules';
import { fetchPlanPrices } from '../api/planPricesApi';

/** Price text of the realtor plan, for example "49 zł / міс", or an empty string until it is known. */
export const usePlanPrice = (interval: BillingInterval | 'free' | undefined): string => {
  const { t, i18n } = useTranslation('db');
  const { data } = useQuery({ queryKey: ['planPrices'], queryFn: fetchPlanPrices, staleTime: 10 * 60 * 1000 });
  if (!data || !interval) return '';

  const format = (amount: number, currency: string) =>
    new Intl.NumberFormat(i18n.resolvedLanguage, { style: 'currency', currency, currencyDisplay: 'narrowSymbol', minimumFractionDigits: amount % 1 ? 2 : 0 }).format(amount);
  if (interval === 'free') return format(0, data.month.currency);
  const { amount, currency } = data[interval];
  return `${format(amount, currency)} / ${t(`subscription.interval.${interval}`)}`;
};
