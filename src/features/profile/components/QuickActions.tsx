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
      <QuickAction icon={FaUserEdit} iconClass="bg-blue-500/10 text-blue-500" label={t('profile.actions.edit')} onClick={onEditClick} />
      <QuickAction icon={FaLock} iconClass="bg-orange-500/10 text-orange-500" label={t('profile.actions.change_password')} onClick={onChangePasswordClick} />
      {onBillingClick && (
        <QuickAction icon={FaCreditCard} iconClass="bg-emerald-500/10 text-emerald-500" label={t('profile.quick_actions.billing_title')} onClick={onBillingClick} />
      )}
      {isPremium && (
        <QuickAction icon={FaChartBar} iconClass="bg-purple-500/10 text-purple-500" label={t('profile.quick_actions.stats_title')} to={ROUTES.stats} />
      )}
      {isRealtor && (
        <QuickAction icon={FaBalanceScale} iconClass="bg-indigo-500/10 text-indigo-500" label={t('stats.comparison.title')} to={ROUTES.comparison} />
      )}
    </div>
  );
};
