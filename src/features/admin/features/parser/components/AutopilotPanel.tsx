import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FaImages, FaListUl, FaRobot } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import { adminAutopilotApi } from '../api/adminAutopilotApi';
import CitiesToCheckModal from './CitiesToCheckModal';
import PhotosToCheckModal from './PhotosToCheckModal';

const QUERY_KEY = ['autopilot'];

/** State of the robot that collects cities, and the way to the cities nobody has checked yet. */
export default function AutopilotPanel() {
    const { t } = useTranslation('db');
    const queryClient = useQueryClient();
    const [isListOpen, setIsListOpen] = useState(false);
    const [isPhotosOpen, setIsPhotosOpen] = useState(false);
    const { data } = useQuery({ queryKey: QUERY_KEY, queryFn: adminAutopilotApi.overview });
    const refresh = () => queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    const verify = useAdminMutation({ mutationFn: adminAutopilotApi.verify, onSuccess: refresh });
    const setEnabled = useAdminMutation({ mutationFn: adminAutopilotApi.setEnabled, onSuccess: refresh });
    if (!data) return null;

    const status = data.running ? t('admin_autopilot.running', { city: data.running })
        : data.enabled ? t('admin_autopilot.on', { count: data.waiting }) : t('admin_autopilot.off');

    return (
        <section aria-labelledby="autopilot-title" className="bg-surface p-4 sm:p-5 rounded-2xl border border-border shadow-xs flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h3 id="autopilot-title" className="m-0 text-base font-bold text-textMain flex items-center gap-2">
                        <FaRobot className="text-primary/70" /> {t('admin_autopilot.title')}
                    </h3>
                    <p className="text-xs text-textMuted mt-1 mb-0">{status}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {data.cities.length > 0 && (
                        <Button variant="primary" size="sm" onClick={() => setIsListOpen(true)}>
                            <FaListUl /> {t('admin_autopilot.open_list', { count: data.cities.length })}
                        </Button>
                    )}
                    {data.photos > 0 && (
                        <Button variant="primary" size="sm" onClick={() => setIsPhotosOpen(true)}>
                            <FaImages /> {t('admin_autopilot.open_photos', { count: data.photos })}
                        </Button>
                    )}
                    {data.canSwitch && (
                        <Button variant="cancel" size="sm" disabled={setEnabled.isPending} onClick={() => setEnabled.mutate(!data.enabled)}>
                            {data.enabled ? t('admin_autopilot.switch_off') : t('admin_autopilot.switch_on')}
                        </Button>
                    )}
                </div>
            </div>
            {data.failed.length > 0 && (
                <p className="m-0 text-xs text-textMuted break-words">
                    {t('admin_autopilot.failed')} {data.failed.map(({ name, error }) => `${name} (${error})`).join('; ')}
                </p>
            )}
            <CitiesToCheckModal
                isOpen={isListOpen}
                onClose={() => setIsListOpen(false)}
                cities={data.cities}
                busy={verify.isPending}
                onVerify={(cityId, onDone) => verify.mutate(cityId, { onSuccess: onDone })}
            />
            <PhotosToCheckModal isOpen={isPhotosOpen} onClose={() => setIsPhotosOpen(false)} onDecided={refresh} />
        </section>
    );
}
