import { useMemo } from 'react';
import { FaCompass } from 'react-icons/fa';
import { useMapTab } from '../hooks/useMapTab';
import { LeafletGeoViewer } from '@/features/admin/core/ui/LeafletGeoViewer';
import MapToolbar from './MapToolbar';

export default function MapTab() {
    const logic = useMapTab();

    // Витягуємо всі POI у єдиний плоский масив для універсального компонента
    const allPois = useMemo(() => {
        return logic.mapData.flatMap(dist => dist.poi_data || []);
    }, [logic.mapData]);

    return (
        <div className="flex flex-col w-full h-full relative bg-surface">
            <MapToolbar logic={logic} />

            {/* Статистика */}
            {Boolean(logic.selectedCity) && logic.mapData.length > 0 && (
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-30 flex items-center gap-2 bg-surface px-3.5 py-2 rounded-xl border border-border shadow-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs tabular-nums font-bold text-textMain">{logic.mapData.length} {logic.t('admin_map.tab.districts_text')}</span>
                    <span className="text-border text-xs">•</span>
                    <span className="text-xs tabular-nums font-semibold text-textMuted">{allPois.length} POI</span>
                </div>
            )}

            {/* Карта */}
            <div className="w-full h-full relative">
                <LeafletGeoViewer
                    mapData={logic.mapData}
                    pois={allPois}
                    activeLayer={logic.activeLayer}
                    fieldsConfig={logic.fieldsConfig}
                    getLabelForKey={logic.getLabelForKey}
                />

                {!logic.selectedCity && !logic.loadingMap && (
                    <div className="absolute inset-0 z-20 flex items-center justify-center p-4 pointer-events-none">
                        <div className="flex flex-col items-center gap-3 text-center p-6 sm:p-7 border border-border rounded-3xl bg-surface shadow-xl max-w-xs sm:max-w-sm pointer-events-auto">
                            <div className="w-11 h-11 bg-primary/10 text-primary rounded-2xl border border-primary/20 flex items-center justify-center text-lg shadow-2xs">
                                <FaCompass />
                            </div>
                            <div>
                                <h3 className="text-sm sm:text-base font-bold text-textMain tracking-tight m-0">
                                    {logic.t('admin_map.tab.empty_title')}
                                </h3>
                                <p className="text-xs text-textMuted m-0 mt-1 leading-relaxed font-medium">
                                    {logic.t('admin_map.tab.empty_desc')}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {logic.loadingMap && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/20">
                        <div className="flex items-center gap-3 bg-surface px-4 py-2.5 rounded-2xl border border-border shadow-xl">
                            <div className="w-4 h-4 border-2 border-border border-t-primary rounded-full animate-spin" />
                            <span className="text-xs tabular-nums font-bold text-textMain">
                                {logic.t('admin_map.tab.loading')}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
