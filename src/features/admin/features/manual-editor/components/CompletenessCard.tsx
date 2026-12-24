import { useTranslation } from 'react-i18next';
import type { Completeness } from '../types';
import StatusBadge from './StatusBadge';

export default function CompletenessCard({ completeness }: { completeness: Completeness }) {
    const { t } = useTranslation('db');
    const statuses = Object.values(completeness);
    const healthPercent = Math.round((statuses.filter(status => status === 'green').length / statuses.length) * 100);

    return (
        <div className="bg-surface p-4 sm:p-5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs flex flex-col justify-between">
            <div>
                <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-textMuted uppercase tracking-wider">
                        {t('admin_manual.editor.completeness')}
                    </span>
                    <span className={`text-base font-bold font-mono ${healthPercent === 100 ? 'text-emerald-600' : healthPercent > 50 ? 'text-amber-500' : 'text-rose-600'}`}>
                        {healthPercent}%
                    </span>
                </div>
                <div className="w-full bg-main h-2.5 rounded-full overflow-hidden mb-4 border border-[#d6ccbf] dark:border-[#4a3f37]">
                    <div className={`h-full transition-all duration-300 ${healthPercent === 100 ? 'bg-emerald-500' : healthPercent > 50 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${healthPercent}%` }}></div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
                <StatusBadge status={completeness.geo} label={t('admin_manual.status.geo')} />
                <StatusBadge status={completeness.infra} label={t('admin_manual.status.infra')} />
                <StatusBadge status={completeness.prices} label={t('admin_manual.status.economy')} />
                <StatusBadge status={completeness.pop} label={t('admin_manual.status.population')} />
                <StatusBadge status={completeness.photo} label={t('admin_manual.status.photo')} />
            </div>
        </div>
    );
}
