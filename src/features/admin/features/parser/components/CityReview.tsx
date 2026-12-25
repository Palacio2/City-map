import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { adminGeoApi } from '@/features/admin/core/api/adminGeoApi';
import type { GeoEntity } from '@/features/admin/core/types/geo.types';
import { Loader } from '@/features/admin/core/ui/Loader';
import ManualEditor from '@/features/admin/features/manual-editor/components/ManualEditor';
import SidebarList from '@/features/admin/features/manual-editor/components/SidebarList';
import { geoQueryKeys } from '@/features/admin/features/manual-editor/config/geoQueryKeys';
import { hasDistrictDraft } from '@/features/admin/features/manual-editor/utils/districtDraft';
import type { CityToCheck } from '../api/adminAutopilotApi';
import { CityProblem } from './CityProblem';

interface CityReviewProps {
    city: CityToCheck;
    /** Names of the districts with edits that are not saved. */
    onUnsavedChange: (districts: string[]) => void;
}

/** Districts of one city with the same editor as in the manual tab. */
export default function CityReview({ city, onUnsavedChange }: CityReviewProps) {
    const { t } = useTranslation('db');
    const { data: districts, error } = useQuery({ queryKey: geoQueryKeys.districts(city.id), queryFn: () => adminGeoApi.getDistricts(city.id) });
    // undefined: nothing chosen yet, so the district with a problem is opened; null: closed by the admin.
    const [chosen, setChosen] = useState<GeoEntity | null | undefined>(undefined);
    const editorRef = useRef<HTMLDivElement>(null);

    const suggested = useMemo(() => {
        const named = city.problems.map(problem => districts?.find(({ name }) => name === problem.district)).find(Boolean);
        return named ?? (districts?.length === 1 ? districts[0] : null);
    }, [city.problems, districts]);
    const selected = chosen === undefined ? suggested : chosen;

    const choose = (district: GeoEntity) => {
        setChosen(district);
        // On a narrow screen the editor stands under the list.
        if (window.matchMedia?.('(max-width: 1023px)').matches) editorRef.current?.scrollIntoView({ block: 'start' });
    };
    const reportUnsaved = () => onUnsavedChange((districts ?? []).filter(({ id }) => hasDistrictDraft(id)).map(({ name }) => name));

    // Drafts of an earlier visit count too.
    useEffect(reportUnsaved, [districts, onUnsavedChange]);

    if (error) return <p role="alert" className="m-0 py-8 text-center text-sm text-rose-700 dark:text-rose-400">{error.message}</p>;
    if (!districts) return <Loader className="py-16" />;

    return (
        <div className="flex flex-col lg:flex-row gap-4 sm:gap-5">
            <div className="w-full lg:w-72 shrink-0 self-start lg:sticky lg:top-0 flex flex-col gap-4">
                {city.problems.length > 0 && (
                    <div className="rounded-2xl border border-border bg-main/50 p-3.5">
                        <h4 className="m-0 mb-2 text-xs font-bold text-textMuted">{t('admin_autopilot.look_closer')}</h4>
                        <ul className="m-0 p-0 list-none flex flex-col gap-1.5 text-xs text-textMain max-h-40 overflow-y-auto scrollbar-thin">
                            {city.problems.map((problem, index) => {
                                const district = districts.find(({ name }) => name === problem.district);
                                return (
                                    <li key={index}>
                                        {district
                                            ? <button type="button" onClick={() => choose(district)} className="text-left cursor-pointer underline-offset-2 hover:underline"><CityProblem problem={problem} /></button>
                                            : <CityProblem problem={problem} />}
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}
                <SidebarList
                    title={t('admin_manual.sidebar.districts')}
                    searchPlaceholder={t('admin_manual.sidebar.search_district')}
                    items={districts}
                    selectedItem={selected}
                    onSelect={choose}
                    showEyeIcon
                />
            </div>
            <div ref={editorRef} className="flex-1 min-w-0">
                <ManualEditor
                    key={selected?.id || 'empty'}
                    selectedCity={{ id: city.id, name: city.name }}
                    selectedDistrict={selected}
                    setSelectedDistrict={setChosen}
                    onDraftChange={reportUnsaved}
                    figuresFirst
                />
            </div>
        </div>
    );
}
