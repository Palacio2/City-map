import type { KeyboardEvent } from 'react';
import { FaLock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';
import { FEATURES_CONFIG } from '@/shared/config/features';

export const SubscriptionLock = () => {
  const { t } = useTranslation('db');
  const navigate = useNavigate();
  const canOpenPlans = FEATURES_CONFIG.ENABLE_SUBSCRIPTIONS_PAGE;

  const openPlans = () => navigate(ROUTES.subscription);
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    openPlans();
  };

  return (
    <div
      className={`flex items-center gap-2 p-3 bg-surface border border-borderClient rounded-lg opacity-70 transition-opacity ${canOpenPlans ? 'cursor-pointer hover:opacity-100' : ''}`}
      {...(canOpenPlans && { role: 'button', tabIndex: 0, onClick: openPlans, onKeyDown: handleKeyDown })}
    >
      <FaLock className="text-accent" />
      <span className="text-sm text-textSecondary font-medium">{t('subscription.required')}</span>
    </div>
  );
};
