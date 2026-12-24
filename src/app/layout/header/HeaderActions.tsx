import { useNavigate } from 'react-router-dom';
import { FaSun, FaMoon, FaHeart, FaGlobe } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useLanguageDropdown } from './hooks/useLanguageDropdown';
import { LANGUAGES } from '@shared/languages';
import { ICON_BUTTON_CLASS } from './config';
import type { HeaderActionsProps } from './types';

const DESKTOP = {
  heart: 'hover:text-danger',
  menu: 'top-[calc(100%+8px)] right-0 shadow-[0_10px_40px_rgba(0,0,0,0.15)] min-w-[160px] z-[1060]',
  menuItem: 'text-left py-2.5 text-sm',
  ai: 'text-[13px]',
};
const MOBILE = {
  heart: 'text-danger',
  menu: 'bottom-[calc(100%+12px)] left-1/2 -translate-x-1/2 shadow-[0_10px_40px_rgba(0,0,0,0.2)] min-w-[140px] z-[1120]',
  menuItem: 'text-center py-3 text-[1rem]',
  ai: 'text-[15px]',
};

/** Theme, favorites, language and AI buttons; `onAction` closes the mobile menu. */
export default function HeaderActions({
  theme, toggleTheme, isAuthenticated, isPremium, canUseAi, handleAiClick, isMobile = false, onAction
}: HeaderActionsProps) {
  const { t, showLanguageDropdown, setShowLanguageDropdown, langRef, changeLanguage } = useLanguageDropdown();
  const navigate = useNavigate();
  const style = isMobile ? MOBILE : DESKTOP;

  return (
    <>
      <button type="button" className={ICON_BUTTON_CLASS} onClick={toggleTheme} title={theme === 'dark' ? t('header.light_mode') : t('header.dark_mode')}>
        {theme === 'dark' ? <FaSun className="text-lg" /> : <FaMoon className="text-lg" />}
      </button>

      {isAuthenticated && isPremium && (
        <button type="button" className={ICON_BUTTON_CLASS} onClick={() => { navigate(ROUTES.favorites); onAction?.(); }} title={t('header.favorites_title')}>
          <FaHeart className={`text-lg ${style.heart}`} />
        </button>
      )}

      <div
        className="relative shrink-0"
        ref={langRef}
        onKeyDown={event => {
          if (event.key !== 'Escape' || !showLanguageDropdown) return;
          event.stopPropagation(); // The mobile menu around stays open.
          setShowLanguageDropdown(false);
        }}
      >
        <button type="button" className={`${ICON_BUTTON_CLASS} ${showLanguageDropdown ? 'border-accent text-accent' : ''}`} onClick={() => setShowLanguageDropdown(!showLanguageDropdown)} aria-expanded={showLanguageDropdown} title={t('header.language_title')}>
          <FaGlobe className="text-lg" />
        </button>
        {showLanguageDropdown && (
          <div className={`absolute bg-surface border border-borderClient rounded-xl p-2 flex flex-col animate-menuIn ${style.menu}`}>
            {LANGUAGES.map(lang => (
              <button key={lang} type="button" lang={lang} onClick={() => changeLanguage(lang)} className={`px-4 font-medium bg-transparent border-none text-textMain rounded-lg hover:bg-accent/10 hover:text-accent transition-colors cursor-pointer ${style.menuItem}`}>
                {t(`header.lang_${lang}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      {canUseAi && (
        <button type="button" className={`${ICON_BUTTON_CLASS} group`} onClick={() => { handleAiClick(); onAction?.(); }} title={t('header.ai_assistant')}>
          <span className={`font-heading font-extrabold tracking-wide group-hover:text-accent transition-colors ${style.ai}`}>AI</span>
        </button>
      )}
    </>
  );
}
