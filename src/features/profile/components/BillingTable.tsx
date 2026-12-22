import { useTranslation } from 'react-i18next';
import type { BillingTableProps } from '../types';
import { BillingRow } from './BillingRow';

export const BillingTable = ({ history }: BillingTableProps) => {
  const { t } = useTranslation('db');

  if (history.length === 0) {
    return <div className="p-16 text-center text-textSecondary text-base font-medium">{t('billing.no_history')}</div>;
  }

  return (
    <div className="flex flex-col sm:gap-0 gap-3 p-2 sm:p-0">
      {history.map(item => <BillingRow key={item.id} item={item} />)}
    </div>
  );
};
