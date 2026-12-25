import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaArrowLeft, FaCheck, FaEdit } from 'react-icons/fa';
import { useModals } from '@/features/admin/core/context/useModals';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { Loader } from '@/features/admin/core/ui/Loader';
import type { CityToCheck } from '../api/adminAutopilotApi';
import { CityProblem, HiddenMark } from './CityProblem';

// The editor brings the map with it, so it is loaded only when a city is opened.
const CityReview = lazy(() => import('./CityReview'));

interface CitiesToCheckModalProps {
    isOpen: boolean;
    onClose: () => void;
    cities: CityToCheck[];
    busy: boolean;
    onVerify: (cityId: string, onDone?: () => void) => void;
}

/** The cities to check; a city opens in the same window, where its districts can be corrected and saved. */
export default function CitiesToCheckModal({ isOpen, onClose, cities, busy, onVerify }: CitiesToCheckModalProps) {
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const { showConfirm } = useModals();
    const [openCity, setOpenCity] = useState<CityToCheck | null>(null);
    const [unsaved, setUnsaved] = useState<string[]>([]);
    const canSave = canDo('manual.save');

    const backToList = () => { setOpenCity(null); setUnsaved([]); };
    const close = () => { backToList(); onClose(); };
    const verifyOpenCity = () => {
        if (!openCity) return;
        const verify = () => onVerify(openCity.id, backToList);
        if (unsaved.length === 0) return verify();
        showConfirm(t('admin_autopilot.unsaved_title'), t('admin_autopilot.unsaved_text', { districts: unsaved.join(', ') }), verify,
            { confirmText: t('admin_autopilot.verify'), confirmVariant: 'primary' });
    };

    const title = openCity
        ? <>{openCity.name} {openCity.data_state === 'suspicious' && <HiddenMark />}</>
        : t('admin_autopilot.list_title');
    const actions = openCity && (
        <>
            <Button variant="cancel" size="sm" onClick={backToList} className="mr-auto"><FaArrowLeft /> {t('admin_autopilot.back')}</Button>
            <Button variant="primary" size="sm" disabled={busy} onClick={verifyOpenCity}><FaCheck /> {t('admin_autopilot.verify')}</Button>
        </>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={close} title={title} maxWidth={openCity ? '1200px' : '720px'} actions={actions} noPadding>
            {/* The padding is inside, so that the sticky header of the editor stands at the very top. */}
            <div className="p-5 sm:p-6">
            {openCity ? (
                <Suspense fallback={<Loader className="py-16" />}>
                    <CityReview key={openCity.id} city={openCity} onUnsavedChange={setUnsaved} />
                </Suspense>
            ) : cities.length === 0 ? (
                <p className="m-0 py-8 text-center text-sm text-textMuted">{t('admin_autopilot.all_checked')}</p>
            ) : (
                <ul className="m-0 p-0 list-none flex flex-col gap-2">
                    {cities.map(city => (
                        <li key={city.id} className="p-3 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-textMain">
                                    {city.name} {city.data_state === 'suspicious' && <HiddenMark />}
                                </div>
                                {city.problems.length > 0 && (
                                    <ul className="mt-1 mb-0 p-0 list-none text-xs text-textMuted flex flex-col gap-0.5">
                                        {city.problems.map((problem, index) => <li key={index}><CityProblem problem={problem} /></li>)}
                                    </ul>
                                )}
                            </div>
                            {canSave && (
                                <div className="flex flex-wrap gap-2 shrink-0">
                                    <Button variant="cancel" size="sm" onClick={() => setOpenCity(city)} aria-label={`${t('common.edit')}: ${city.name}`}>
                                        <FaEdit /> {t('common.edit')}
                                    </Button>
                                    <Button variant="primary" size="sm" disabled={busy} onClick={() => onVerify(city.id)} aria-label={`${t('admin_autopilot.verify')}: ${city.name}`}>
                                        <FaCheck /> {t('admin_autopilot.verify')}
                                    </Button>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            </div>
        </BaseModal>
    );
}
