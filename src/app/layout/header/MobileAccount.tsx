import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaChevronRight } from 'react-icons/fa';
import type { User } from '@supabase/supabase-js';
import { ROUTES } from '@shared/routes';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';
import { accountName } from '@/shared/utils/accountProfile';

interface MobileAccountProps {
  readonly user: User | null;
  readonly onLogin: () => void;
  readonly onClose: () => void;
}

/** The top of the phone menu: the person's account, or a reason and two ways to get one. */
export default function MobileAccount({ user, onLogin, onClose }: MobileAccountProps) {
  const { t } = useTranslation('db');

  if (user) {
    const name = accountName(user.user_metadata);
    return (
      <Link to={ROUTES.profile} onClick={onClose} className="flex items-center gap-3 px-6 py-4 border-b border-borderClient hover:bg-body transition-colors shrink-0">
        <span aria-hidden="true" className="w-11 h-11 rounded-full bg-accent text-onAccent flex items-center justify-center font-bold text-lg shrink-0">
          {(name || user.email || '?').charAt(0).toUpperCase()}
        </span>
        <span className="flex flex-col min-w-0 flex-1">
          <span className="text-textMain font-bold truncate">{name || t('header.profile')}</span>
          <span className="text-textSecondary text-sm truncate">{user.email}</span>
        </span>
        <FaChevronRight className="text-xs text-textSecondary shrink-0" />
      </Link>
    );
  }

  return (
    <div className="flex flex-col gap-3 px-6 py-5 bg-accent/10 border-b border-borderClient shrink-0">
      {!PAYMENTS_ENABLED && (
        <div>
          <p className="m-0 font-heading font-bold text-lg leading-snug text-textMain">{t('early_access.guest_title')}</p>
          <p className="m-0 mt-1 text-sm leading-relaxed text-textSecondary">{t('early_access.guest_text')}</p>
        </div>
      )}
      <Link to={ROUTES.register} onClick={onClose} className="ui-button-primary w-full !px-4 !py-3 text-[0.95rem]">
        {t('early_access.guest_action')}
      </Link>
      <button type="button" onClick={onLogin} className="w-full min-h-12 rounded-xl border border-borderClient bg-surface text-textMain font-semibold cursor-pointer hover:border-accent hover:text-accent transition-colors">
        {t('header.login')}
      </button>
    </div>
  );
}
