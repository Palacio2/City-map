import { useTranslation } from 'react-i18next';
import { FaBuilding, FaGem, FaUser } from 'react-icons/fa';
import { BADGE_BASE } from '../config/badge';

export default function UserPlanBadge({ plan }: { plan: string }) {
    const { t } = useTranslation('db');

    switch (plan?.toLowerCase()) {
        case 'realtor':
        case 'ріелтор':
            return (
                <span className={`${BADGE_BASE} bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/50`}>
                    <FaBuilding className="text-[10px] text-cyan-600 dark:text-cyan-400" />
                    <span>{t('admin_users.roles.realtor')}</span>
                </span>
            );
        case 'premium':
        case 'преміум':
            return (
                <span className={`${BADGE_BASE} bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/50`}>
                    <FaGem className="text-[10px] text-purple-600 dark:text-purple-400" />
                    <span>Premium</span>
                </span>
            );
        default:
            return (
                <span className={`${BADGE_BASE} bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-400/50 dark:border-slate-600/50`}>
                    <FaUser className="text-[9px] opacity-50" />
                    <span>{t('admin_users.roles.basic')}</span>
                </span>
            );
    }
}
