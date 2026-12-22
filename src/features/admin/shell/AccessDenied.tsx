import { useTranslation } from 'react-i18next';
import { FaExclamationTriangle } from 'react-icons/fa';

export function AccessDenied() {
    const { t } = useTranslation('db');

    return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-surface rounded-3xl border border-[#d6ccbf] dark:border-[#4a3f37]">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center text-xl mb-3">
                <FaExclamationTriangle />
            </div>
            <h3 className="text-base font-bold text-textMain m-0 mb-1">
                {t('admin_panel.access_denied_title')}
            </h3>
            <p className="text-xs text-textMuted max-w-sm m-0">
                {t('admin_panel.access_denied_desc')}
            </p>
        </div>
    );
}
