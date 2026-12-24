import { useTranslation } from 'react-i18next';
import { FaExclamationTriangle } from 'react-icons/fa';

export function TabCrashed() {
    const { t } = useTranslation('db');

    return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center text-xl mb-3">
                <FaExclamationTriangle />
            </div>
            <h3 className="text-base font-bold text-textMain m-0 mb-1">
                {t('common.error')}
            </h3>
            <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-primary text-onAccent rounded-lg">
                {t('common.refresh', 'Оновити сторінку')}
            </button>
        </div>
    );
}
