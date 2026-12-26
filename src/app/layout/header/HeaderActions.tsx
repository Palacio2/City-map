import { useNavigate } from 'react-router-dom';
import { FaSun, FaMoon, FaHeart, FaGlobe } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useLanguageDropdown } from './hooks/useLanguageDropdown';
import { LANGUAGES } from '@shared/languages';
import { ICON_BUTTON_CLASS } from './config';
import type { HeaderActionsProps } from './types';

/** Theme, favorites, language and AI buttons on wide screens. */
export default function HeaderActions({
  theme, toggleTheme, isAuthenticated, isPremium, canUseAi, handleAiClick,
}: HeaderActionsProps) {
  const { t, showLanguageDropdown, setShowLanguageDropdown, langRef, changeLanguage } = useLanguageDropdown();
  const navigate = useNavigate();

  return (
    <>
      <button type="button" className={ICON_BUTTON_CLASS} onClick={toggleTheme} title={theme === 'dark' ? t('header.light_mode') : t('header.dark_mode')}>
        {theme === 'dark' ? <FaSun className="text-lg" /> : <FaMoon className="text-lg" />}
      </button>

      {isAuthenticated && isPremium && (
        <button type="button" className={ICON_BUTTON_CLASS} onClick={() => navigate(ROUTES.favorites)} title={t('header.favorites_title')}>
          <FaHeart className="text-lg hover:text-danger" />
        </button>
      )}

      <div
        className="relative shrink-0"
        ref={langRef}
        onKeyDown={event => {
          if (event.key !== 'Escape' || !showLanguageDropdown) return;
          setShowLanguageDropdown(false);
        }}
      >
        <button type="button" className={`${ICON_BUTTON_CLASS} ${showLanguageDropdown ? 'border-accent text-accent' : ''}`} onClick={() => setShowLanguageDropdown(!showLanguageDropdown)} aria-expanded={showLanguageDropdown} title={t('header.language_title')}>
          <FaGlobe className="text-lg" />
        </button>
        {showLanguageDropdown && (
          <div className="absolute top-[calc(100%+8px)] right-0 min-w-[160px] z-[1060] bg-surface border border-borderClient rounded-xl p-2 flex flex-col animate-menuIn shadow-[0_10px_40px_rgba(0,0,0,0.15)]">
            {LANGUAGES.map(lang => (
              <button key={lang} type="button" lang={lang} onClick={() => changeLanguage(lang)} className="px-4 py-2.5 text-left text-sm font-medium bg-transparent border-none text-textMain rounded-lg hover:bg-accent/10 hover:text-accent transition-colors cursor-pointer">
                {t(`header.lang_${lang}`)}
              </button>
            ))}
          </div>
        )}
      </div>

      {canUseAi && (
        <button type="button" className={`${ICON_BUTTON_CLASS} group`} onClick={handleAiClick} title={t('header.ai_assistant')}>
          <span className="font-heading font-extrabold tracking-wide text-[13px] group-hover:text-accent transition-colors">AI</span>
        </button>
      )}
    </>
  );
}
