import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FaCheck, FaEyeSlash, FaRobot } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import { getDistrictEditUrl } from '@/features/admin/features/dashboard/utils/districts';
import { adminAutopilotApi, type AutopilotOverview } from '../api/adminAutopilotApi';

const QUERY_KEY = ['autopilot'];

/** Cities that the robot has collected and nobody has checked yet, with the reasons to look closer. */
export default function AutopilotPanel() {
    const { t } = useTranslation('db');
    const queryClient = useQueryClient();
    const { data } = useQuery({ queryKey: QUERY_KEY, queryFn: adminAutopilotApi.overview });
    const refresh = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    const verify = useAdminMutation({ mutationFn: adminAutopilotApi.verify, onSuccess: refresh });
    const setEnabled = useAdminMutation({ mutationFn: adminAutopilotApi.setEnabled, onSuccess: refresh });
    if (!data) return null;

    const status = data.running ? t('admin_autopilot.running', { city: data.running })
        : data.enabled ? t('admin_autopilot.on', { count: data.waiting }) : t('admin_autopilot.off');

    return (
        <section aria-labelledby="autopilot-title" className="bg-surface p-4 sm:p-5 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-xs flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 id="autopilot-title" className="m-0 text-base font-bold text-textMain flex items-center gap-2">
                        <FaRobot className="text-primary/70" /> {t('admin_autopilot.title')}
                    </h3>
                    <p className="text-xs text-textMuted mt-1 mb-0">{status}</p>
                </div>
                {data.canSwitch && (
                    <Button variant={data.enabled ? 'cancel' : 'primary'} size="sm" disabled={setEnabled.isPending} onClick={() => setEnabled.mutate(!data.enabled)}>
                        {data.enabled ? t('admin_autopilot.switch_off') : t('admin_autopilot.switch_on')}
                    </Button>
                )}
            </div>
            {data.cities.length > 0 && (
                <ul className="m-0 p-0 list-none flex flex-col gap-2">
                    {data.cities.map(city => (
                        <CityToCheck key={city.id} city={city} busy={verify.isPending} onVerify={() => verify.mutate(city.id)} />
                    ))}
                </ul>
            )}
            {data.failed.length > 0 && (
                <p className="m-0 text-xs text-textMuted break-words">
                    {t('admin_autopilot.failed')} {data.failed.map(({ name, error }) => `${name} (${error})`).join('; ')}
                </p>
            )}
        </section>
    );
}

interface CityToCheckProps {
    city: AutopilotOverview['cities'][number];
    busy: boolean;
    onVerify: () => void;
}

function CityToCheck({ city, busy, onVerify }: CityToCheckProps) {
    const { t } = useTranslation('db');
    return (
        <li className="p-3 rounded-xl border border-[#d6ccbf] dark:border-[#4a3f37] flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-textMain">
                    <a href={getDistrictEditUrl({ cityId: city.id, cityName: city.name, countryId: city.country_id })} className="text-primary underline-offset-2 hover:underline">{city.name}</a>
                    {city.data_state === 'suspicious' && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400"><FaEyeSlash /> {t('admin_autopilot.hidden')}</span>
                    )}
                </div>
                {city.problems.length > 0 && (
                    <ul className="mt-1.5 mb-0 pl-4 text-xs text-textMuted flex flex-col gap-0.5">
                        {city.problems.map((problem, index) => (
                            <li key={index} className={problem.hide ? 'text-rose-700 dark:text-rose-400' : undefined}>
                                {problem.district && `${problem.district}: `}{t(`admin_autopilot.problem.${problem.code}`, problem.details ?? {})}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <Button variant="primary" size="sm" disabled={busy} onClick={onVerify} className="shrink-0">
                <FaCheck /> {t('admin_autopilot.verify')}
            </Button>
        </li>
    );
}
