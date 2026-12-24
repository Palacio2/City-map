import { FaMapMarkedAlt } from 'react-icons/fa';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { LeafletGeoViewer } from '@/features/admin/core/ui/LeafletGeoViewer';
import { useCityMap } from '../hooks/useCityMap';
import type { Entity } from '../types';

interface CityMapModalProps {
    isOpen: boolean;
    onClose: () => void;
    city: Entity | null;
}

export default function CityMapModal({ isOpen, onClose, city }: CityMapModalProps) {
    const { t, fieldsConfig, mapData, pois, loading, activeLayer, setActiveLayer, getLabelForKey } = useCityMap(isOpen, city);

    const titleContent = (
        <div className="flex items-center gap-2">
            <FaMapMarkedAlt className="text-primary text-sm" />
            <span className="text-sm font-bold text-textMain">{city?.name} — {t('admin_map.tab.overview')}</span>
        </div>
    );

    return (
        <BaseModal isOpen={isOpen} onClose={onClose} title={titleContent} maxWidth="85vw" noPadding>
            <div className="h-[80vh] w-full relative bg-main overflow-hidden">
                {!loading && mapData.length > 0 && (
                    <div className="absolute top-3 right-3 z-[400] flex bg-surface/95 backdrop-blur-md p-1 rounded-2xl border border-[#d6ccbf] dark:border-[#4a3f37] shadow-md">
                        {(['polygons', 'markers', 'all'] as const).map(layer => (
                            <button
                                key={layer}
                                onClick={() => setActiveLayer(layer)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                    activeLayer === layer ? 'bg-primary text-onAccent shadow-xs' : 'text-textMuted hover:text-textMain'
                                }`}
                            >
                                {layer === 'polygons' && t('admin_map.tab.layer_polygons')}
                                {layer === 'markers' && t('admin_map.tab.layer_markers')}
                                {layer === 'all' && t('admin_map.tab.layer_all')}
                            </button>
                        ))}
                    </div>
                )}
                {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-surface/80 z-50 backdrop-blur-xs">
                        <div className="flex items-center gap-2.5 text-textMuted text-xs font-bold">
                            <div className="w-6 h-6 border-3 border-border border-t-primary rounded-full animate-spin" />
                            <span>{t('admin_map.tab.loading')}</span>
                        </div>
                    </div>
                ) : (
                    <LeafletGeoViewer
                        mapData={mapData}
                        pois={pois}
                        activeLayer={activeLayer}
                        fieldsConfig={fieldsConfig}
                        getLabelForKey={getLabelForKey}
                    />
                )}
            </div>
        </BaseModal>
    );
}
