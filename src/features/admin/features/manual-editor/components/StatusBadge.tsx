import { FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import type { CompletenessStatus } from '../types';

interface StatusBadgeProps {
    status: CompletenessStatus;
    label: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
    const isGood = status === 'green';
    const isWarn = status === 'yellow';
    return (
        <div className={`flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold ${
            isGood ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' :
            isWarn ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400' :
            'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
        }`}>
            <span>{label}</span>
            {isGood ? <FaCheckCircle className="text-xs" /> : <FaExclamationTriangle className="text-xs" />}
        </div>
    );
}
