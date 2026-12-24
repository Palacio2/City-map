import { useTranslation } from 'react-i18next';
import { FaUserEdit, FaLock, FaCreditCard, FaChartBar, FaBalanceScale } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import type { QuickActionsProps } from '../types';
import { QuickAction } from './QuickAction';

export const QuickActions = ({ onEditClick, onChangePasswordClick, onBillingClick }: QuickActionsProps) => {
  const { t } = useTranslation('db');
  const { isPremium, isRealtor } = useSubscription();

  return (
    <div className="flex flex-col gap-3">
      <QuickAction icon={FaUserEdit} label={t('profile.actions.edit')} onClick={onEditClick} />
      <QuickAction icon={FaLock} label={t('profile.actions.change_password')} onClick={onChangePasswordClick} />
      {onBillingClick && (
        <QuickAction icon={FaCreditCard} label={t('profile.quick_actions.billing_title')} onClick={onBillingClick} />
      )}
      {isPremium && (
        <QuickAction icon={FaChartBar} label={t('profile.quick_actions.stats_title')} to={ROUTES.stats} />
      )}
      {isRealtor && (
        <QuickAction icon={FaBalanceScale} label={t('stats.comparison.title')} to={ROUTES.comparison} />
      )}
    </div>
  );
};
