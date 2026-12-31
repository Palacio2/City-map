import { useTranslation } from 'react-i18next';
import { FaBuilding, FaUser } from 'react-icons/fa';
import type { PlanName } from '@shared/planRules';
import { BADGE_BASE } from '../config/badge';

export default function UserPlanBadge({ plan }: { plan: PlanName }) {
    const { t } = useTranslation('db');

    if (plan === 'realtor') {
        return (
            <span className={`${BADGE_BASE} bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/50`}>
                <FaBuilding className="text-xs text-cyan-600 dark:text-cyan-400" />
                <span>{t('admin_users.roles.realtor')}</span>
            </span>
        );
    }
    return (
        <span className={`${BADGE_BASE} bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-400/50 dark:border-slate-600/50`}>
            <FaUser className="text-xs opacity-50" />
            <span>{t('admin_users.roles.basic')}</span>
        </span>
    );
}
