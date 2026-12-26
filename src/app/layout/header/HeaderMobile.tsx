import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaHeart, FaRobot, FaSignOutAlt } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import type { HeaderMobileProps } from './types';
import { useHeaderLinks } from './hooks/useHeaderLinks';
import MobileAccount from './MobileAccount';
import MobileSettings from './MobileSettings';

const ROW = 'flex items-center gap-4 w-full min-h-12 px-3 rounded-xl text-base font-semibold text-left transition-colors cursor-pointer';
const PLAIN = `${ROW} text-textMain hover:bg-body`;
const ICON = 'text-lg shrink-0 text-textSecondary';

/** The menu on phones: who is signed in, the pages, the settings and the way out. */
export default function HeaderMobile({
  user, isPremium, canUseAi, theme, toggleTheme, handleAiClick, handleAuthClick, onClose,
}: HeaderMobileProps) {
  const { t } = useTranslation('db');
  const { pathname } = useLocation();
  const links = useHeaderLinks(user);
  const pages = [
    ...links.slice(0, 1),
    ...(user && isPremium ? [{ path: ROUTES.favorites, label: t('header.favorites_title'), icon: FaHeart, isActive: pathname === ROUTES.favorites }] : []),
    // The account at the top leads to the profile.
    ...links.slice(1).filter(link => link.path !== ROUTES.profile),
  ];

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto custom-scrollbar">
      <MobileAccount user={user} onLogin={handleAuthClick} onClose={onClose} />

      <nav className="flex flex-col gap-1 px-3 py-3">
        {pages.map(({ path, label, icon: Icon, isActive }) => (
          <Link
            key={path}
            to={path}
            onClick={onClose}
            aria-current={isActive ? 'page' : undefined}
            className={isActive ? `${ROW} bg-accent/10 text-primary` : PLAIN}
          >
            <Icon className={isActive ? 'text-lg shrink-0' : ICON} />
            {label}
          </Link>
        ))}
        {canUseAi && (
          <button type="button" className={PLAIN} onClick={() => { handleAiClick(); onClose(); }}>
            <FaRobot className={ICON} />
            {t('header.ai_assistant')}
          </button>
        )}
      </nav>

      <div className="mt-auto border-t border-borderClient px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-col gap-3">
        <MobileSettings theme={theme} toggleTheme={toggleTheme} />
        {user && (
          <button type="button" className={`${ROW} text-danger hover:bg-danger/5`} onClick={handleAuthClick}>
            <FaSignOutAlt className="text-lg shrink-0" />
            {t('header.logout')}
          </button>
        )}
      </div>
    </div>
  );
}
