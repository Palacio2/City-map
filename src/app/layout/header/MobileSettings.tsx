import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FaMoon, FaSun } from 'react-icons/fa';
import { LANGUAGES } from '@shared/languages';

interface MobileSettingsProps {
  readonly theme: string;
  readonly toggleTheme: () => void;
}

const Choice = ({ isChosen, onChoose, lang, children }: {
  readonly isChosen: boolean; readonly onChoose: () => void; readonly lang?: string; readonly children: ReactNode;
}) => (
  <button
    type="button"
    lang={lang}
    aria-pressed={isChosen}
    onClick={() => { if (!isChosen) onChoose(); }}
    className={`flex-1 min-h-10 px-1 rounded-lg inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors cursor-pointer ${isChosen ? 'bg-surface text-textMain shadow-xs' : 'text-textSecondary hover:text-textMain'}`}
  >
    {children}
  </button>
);

/** Every choice is in sight, so nothing opens over the menu. */
export default function MobileSettings({ theme, toggleTheme }: MobileSettingsProps) {
  const { t, i18n } = useTranslation('db');
  const group = 'flex gap-1 p-1 rounded-xl bg-hover dark:bg-body';

  return (
    <>
      <div role="group" aria-label={t('header.language_title')} className={group}>
        {LANGUAGES.map(lang => (
          <Choice key={lang} lang={lang} isChosen={i18n.resolvedLanguage === lang} onChoose={() => void i18n.changeLanguage(lang)}>
            {t(`header.lang_${lang}`)}
          </Choice>
        ))}
      </div>
      <div className={group}>
        <Choice isChosen={theme !== 'dark'} onChoose={toggleTheme}><FaSun /> {t('header.light_mode')}</Choice>
        <Choice isChosen={theme === 'dark'} onChoose={toggleTheme}><FaMoon /> {t('header.dark_mode')}</Choice>
      </div>
    </>
  );
}
