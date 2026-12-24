import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaUser } from 'react-icons/fa';
import { accountName } from '@/shared/utils/accountProfile';
import { ROUTES } from '@shared/routes';
import HeaderActions from './HeaderActions';
import type { HeaderMobileProps } from './types';

export default function HeaderMobile({ user, handleAuthClick, onClose, ...actions }: HeaderMobileProps) {
  const { t } = useTranslation('db');
  const { isAuthenticated } = actions;

  return (
    <div className="flex lg:hidden flex-col mt-auto p-5 bg-body border-t border-borderClient rounded-t-[2rem] shadow-[0_-10px_30px_rgba(0,0,0,0.03)] shrink-0 z-10 gap-4 relative">
      
      {/* Mobile Icons Row */}
      <div className="flex flex-row items-center justify-around gap-2 bg-surface p-2 rounded-[1.25rem] border border-borderClient shadow-xs">
        <HeaderActions {...actions} isMobile onAction={onClose} />
      </div>

      {/* Mobile Account Card (User Info + Action) */}
      {isAuthenticated && user ? (
        <div className="flex flex-col bg-surface border border-borderClient rounded-[1.25rem] overflow-hidden shadow-xs">
          <Link to={ROUTES.profile} onClick={onClose} className="flex items-center gap-4 p-4 hover:bg-body transition-colors">
            <div className="w-11 h-11 rounded-full bg-accent/10 text-accent flex items-center justify-center font-bold text-[1.1rem] shrink-0">
              {accountName(user?.user_metadata).charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || <FaUser className="text-[1rem]" />}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-textMain font-bold text-[0.95rem] truncate">
                {accountName(user?.user_metadata) || t('header.profile')}
              </span>
              <span className="text-textSecondary font-medium text-[0.8rem] truncate">
                {user?.email}
              </span>
            </div>
          </Link>
          <div className="h-[1px] bg-borderClient w-full" />
          <button
            type="button"
            onClick={handleAuthClick}
            className="flex items-center justify-center w-full p-4 text-danger font-bold text-[0.95rem] uppercase tracking-wider hover:bg-danger/5 transition-colors cursor-pointer border-none bg-transparent outline-hidden"
          >
            {t('header.logout')}
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="w-full p-4 bg-textMain text-surface rounded-[1.25rem] font-bold text-[0.95rem] uppercase tracking-wider shadow-md active:scale-[0.98] transition-transform cursor-pointer border-none outline-hidden"
          onClick={handleAuthClick}
        >
          {t('header.login')}
        </button>
      )}
    </div>
  );
}
