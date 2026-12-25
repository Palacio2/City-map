import { useTranslation } from 'react-i18next';
import { FaEyeSlash } from 'react-icons/fa';
import type { AutopilotProblem } from '../api/adminAutopilotApi';

/** Why the robot asks to look at the city; red when the reason hides the city on the site. */
export function CityProblem({ problem }: { problem: AutopilotProblem }) {
    const { t } = useTranslation('db');
    return (
        <span className={problem.hide ? 'text-rose-700 dark:text-rose-400' : undefined}>
            {problem.district && `${problem.district}: `}{t(`admin_autopilot.problem.${problem.code}`, problem.details ?? {})}
        </span>
    );
}

export function HiddenMark() {
    const { t } = useTranslation('db');
    return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400"><FaEyeSlash /> {t('admin_autopilot.hidden')}</span>
    );
}
