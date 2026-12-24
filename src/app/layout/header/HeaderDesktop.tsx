import { useTranslation } from 'react-i18next';
import HeaderActions from './HeaderActions';
import type { HeaderDesktopProps } from './types';

export default function HeaderDesktop({ handleAuthClick, ...actions }: HeaderDesktopProps) {
  const { t } = useTranslation('db');
  const { isAuthenticated } = actions;

  return (
    <div className="hidden lg:flex flex-row items-center gap-3 w-auto pl-8 border-l border-borderClient">
      <HeaderActions {...actions} />
      <button type="button" onClick={handleAuthClick} className={`px-6 h-10 rounded-xl font-heading font-bold text-sm uppercase tracking-wider transition-all shadow-xs hover:shadow-md hover:-translate-y-0.5 cursor-pointer ${isAuthenticated ? 'bg-danger/10 border-2 border-solid border-danger text-danger hover:bg-danger hover:text-onAccent' : 'bg-textMain border-2 border-solid border-transparent text-surface hover:bg-accent hover:border-accent hover:text-onAccent'}`}>
        {isAuthenticated ? t('header.logout') : t('header.login')}
      </button>
    </div>
  );
}
