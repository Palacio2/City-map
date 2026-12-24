import { memo } from 'react';
import { Link } from 'react-router-dom';
import { FaBars, FaTimes } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';
import { useDialog } from '@/shared/hooks/useDialog';
import { useAiAssistant } from '@/features/aiAssistant/hooks/useAiAssistant';
import Loader from '@/shared/ui/Loader';
import GlobalBanner from './GlobalBanner';
import HeaderAiAssistant from './header/HeaderAiAssistant';
import HeaderDesktop from './header/HeaderDesktop';
import HeaderMobile from './header/HeaderMobile';
import HeaderNav from './header/HeaderNav';
import { useHeader } from './header/hooks/useHeader';

const Header = () => {
  const { t } = useTranslation('db');
  const {
    theme, toggleTheme, isAuthenticated, user, isLoading, isPremium, canUseAi,
    isMenuOpen, openMenu, closeMenu, handleAuthClick
  } = useHeader();
  const menuRef = useDialog<HTMLDivElement>(isMenuOpen, closeMenu);
  const assistant = useAiAssistant();
  const actions = {
    theme, toggleTheme, isAuthenticated, isPremium, canUseAi, handleAiClick: assistant.open, handleAuthClick
  };

  if (isLoading) {
    return (
      <div className="fixed top-0 left-0 w-full h-[var(--header-height)] flex items-center justify-center bg-surface z-[1000]">
        <Loader size="small" />
      </div>
    );
  }

  return (
    <>
      <header className="sticky top-0 left-0 w-full z-[1000] flex flex-col pt-[env(safe-area-inset-top)] border-b border-borderClient transition-colors duration-300 bg-surface">
        <GlobalBanner />
        <div className="w-full h-[var(--header-height,70px)]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
            <div className="shrink-0 z-[1060]">
              <Link to={ROUTES.home} className="font-heading text-xl sm:text-2xl font-bold text-textMain uppercase tracking-wider flex items-center group relative">
                KVARTAL<span className="text-accent text-3xl leading-none ml-0.5 group-hover:animate-pulse">.</span>
              </Link>
            </div>

            {/* MOBILE ONLY: Burger Button */}
            <div className="flex items-center gap-2 lg:hidden z-[1030]">
              <button
                type="button"
                className="text-2xl text-textMain p-2 hover:text-accent transition-colors bg-transparent border-none cursor-pointer"
                onClick={openMenu}
                aria-label={t('header.toggle_menu')}
                aria-expanded={isMenuOpen}
              >
                <FaBars />
              </button>
            </div>

            {/* MOBILE OVERLAY */}
            <button
              type="button"
              className={`fixed inset-0 w-full h-[100dvh] border-none appearance-none cursor-default bg-black/60 backdrop-blur-xs z-[1090] lg:hidden transition-opacity duration-300 ${isMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
              onClick={closeMenu}
              aria-label={t('header.close_menu')}
              tabIndex={-1}
            />

            {/* MAIN SIDEBAR/NAV CONTAINER: a closed menu is invisible, or Tab would walk through it */}
            <div ref={menuRef} role={isMenuOpen ? 'dialog' : undefined} aria-modal={isMenuOpen || undefined} aria-label={isMenuOpen ? t('header.toggle_menu') : undefined} className={`
              fixed lg:static top-0 right-0 h-[100dvh] lg:h-auto w-[320px] sm:w-[380px] lg:w-auto bg-surface lg:bg-transparent
              border-l border-borderClient lg:border-none shadow-2xl lg:shadow-none z-[1100] lg:z-auto
              flex flex-col lg:flex-row flex-1 transition-[transform,visibility] duration-300 ease-out overflow-hidden lg:overflow-visible
              ${isMenuOpen ? 'translate-x-0' : 'translate-x-full invisible lg:translate-x-0 lg:visible'}
            `}>

              {/* MOBILE SIDEBAR HEADER */}
              <div className="flex lg:hidden items-center justify-between px-6 h-[70px] border-b border-borderClient relative z-10 shrink-0 bg-surface">
                <span className="font-heading text-xl font-bold text-textMain uppercase tracking-wider">
                  KVARTAL<span className="text-accent">.</span>
                </span>
                <button
                  type="button"
                  className="flex items-center justify-center w-10 h-10 rounded-full bg-body border border-borderClient text-textSecondary hover:text-textMain hover:bg-borderClient transition-colors cursor-pointer"
                  onClick={closeMenu}
                  aria-label={t('header.close_menu')}
                >
                  <FaTimes />
                </button>
              </div>

              <HeaderNav
                isAuthenticated={isAuthenticated}
                user={user}
                onLinkClick={closeMenu}
              />

              <HeaderDesktop {...actions} />
              <HeaderMobile {...actions} user={user} onClose={closeMenu} />

            </div>
          </div>
        </div>
      </header>

      <HeaderAiAssistant assistant={assistant} canUseAi={canUseAi} userId={user?.id} />
    </>
  );
};

export default memo(Header);
