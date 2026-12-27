import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FaCheck, FaTimes } from 'react-icons/fa';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { Loader } from '@/features/admin/core/ui/Loader';
import { adminAutopilotApi, type PhotoToCheck } from '../api/adminAutopilotApi';

const QUERY_KEY = ['autopilot-photos'];

interface PhotosToCheckModalProps {
    isOpen: boolean;
    onClose: () => void;
    onDecided: () => void;
}

/** Photos found by the robot, city by city: a person sees at once a map or a wrong place that the robot missed. */
export default function PhotosToCheckModal({ isOpen, onClose, onDecided }: PhotosToCheckModalProps) {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const queryClient = useQueryClient();
    const { data: photos } = useQuery({ queryKey: QUERY_KEY, queryFn: adminAutopilotApi.photos, enabled: isOpen });
    const decide = useAdminMutation({
        mutationFn: adminAutopilotApi.decidePhotos,
        onSuccess: (_result, { districtIds }) => {
            queryClient.setQueryData<PhotoToCheck[]>(QUERY_KEY, current => current?.filter(photo => !districtIds.includes(photo.district_id)));
            onDecided();
        },
    });
    const canSave = canDo('manual.save');
    const cities = [...new Set((photos ?? []).map(({ city }) => city))];

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={t('admin_autopilot.photos_title')} maxWidth="1100px">
            {!photos ? <Loader className="py-16" /> : photos.length === 0 ? (
                <p className="m-0 py-8 text-center text-sm text-textMuted">{t('admin_autopilot.no_photos')}</p>
            ) : (
                <>
                    <p className="m-0 text-sm text-textMuted">{t('admin_autopilot.photos_hint')}</p>
                    {cities.map(city => {
                        const own = photos.filter(photo => photo.city === city);
                        return (
                            <section key={city} aria-label={city} className="mt-6">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                    <h4 className="m-0 text-base font-bold text-textMain">{city} ({own.length})</h4>
                                    {canSave && own.length > 1 && (
                                        <Button variant="cancel" size="sm" disabled={decide.isPending} aria-label={`${t('admin_autopilot.approve_city')}: ${city}`}
                                            onClick={() => decide.mutate({ districtIds: own.map(photo => photo.district_id), approve: true })}>
                                            <FaCheck /> {t('admin_autopilot.approve_city')}
                                        </Button>
                                    )}
                                </div>
                                <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {own.map(photo => (
                                        <li key={photo.district_id} className="rounded-xl border border-border overflow-hidden flex flex-col">
                                            <img src={photo.url} alt={photo.district} loading="lazy" className="w-full aspect-[3/2] object-cover bg-main" />
                                            <div className="p-3 flex flex-col gap-2 flex-1">
                                                <div className="text-sm font-semibold text-textMain">{photo.district}</div>
                                                <a href={photo.source_url} target="_blank" rel="noopener noreferrer" className="text-xs text-textMuted break-words">
                                                    {photo.title} ({photo.author}, {photo.license})
                                                </a>
                                                {canSave && (
                                                    <div className="flex flex-wrap gap-2 mt-auto pt-1">
                                                        <Button variant="primary" size="sm" disabled={decide.isPending} aria-label={`${t('admin_autopilot.approve')}: ${photo.district}`}
                                                            onClick={() => decide.mutate({ districtIds: [photo.district_id], approve: true })}>
                                                            <FaCheck /> {t('admin_autopilot.approve')}
                                                        </Button>
                                                        <Button variant="cancel" size="sm" disabled={decide.isPending} aria-label={`${t('admin_autopilot.reject')}: ${photo.district}`}
                                                            onClick={() => decide.mutate({ districtIds: [photo.district_id], approve: false })}>
                                                            <FaTimes /> {t('admin_autopilot.reject')}
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        );
                    })}
                </>
            )}
        </BaseModal>
    );
}
