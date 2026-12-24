import { FaTrash, FaGlobe, FaCheckCircle } from 'react-icons/fa';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import { LeafletGeoViewer } from '@/features/admin/core/ui/LeafletGeoViewer';
import { useMapEditor } from '../hooks/useMapEditor';
import type { MapEditorModalProps } from '../types';
import MapEditorSidebar from './MapEditorSidebar';

export default function MapEditorDialog({ onClose, rowData, onSaveMapData, readOnly }: Omit<MapEditorModalProps, 'isOpen'>) {
    const logic = useMapEditor({ rowData, onSaveMapData, onClose });

    return (
        <BaseModal
            isOpen
            onClose={logic.requestClose}
            title={
                <div className="flex items-center gap-2">
                    <FaGlobe className="text-primary text-sm" />
                    <span className="text-sm font-bold text-textMain">{logic.t('admin_map.editor.title')}: {rowData?.name}</span>
                </div>
            }
            maxWidth="90vw"
            actions={!readOnly && (
                <>
                    <Button variant="cancel" size="sm" onClick={logic.requestClose}>{logic.t('admin_map.editor.cancel')}</Button>
                    <Button variant="success" size="sm" onClick={logic.handleSave}>
                        <FaCheckCircle className="text-xs" /> {logic.t('admin_map.editor.apply', 'Застосувати')}
                    </Button>
                </>
            )}
            noPadding
        >
            <div className="flex flex-col md:flex-row h-[75vh] w-full relative overflow-hidden bg-main">
                <MapEditorSidebar logic={logic} readOnly={readOnly} />
                <div className="flex-1 relative z-1 h-full">
                    <LeafletGeoViewer
                        singleGeoJson={rowData?.geojson as Record<string, unknown>}
                        pois={logic.filteredPois}
                        fieldsConfig={logic.fieldsConfig}
                        getLabelForKey={(type) => logic.getFieldByPoiType(type)?.label || type}
                        isAddingMode={logic.isAddingMode}
                        onMapClick={logic.handleMapClick}
                        onMarkerClick={logic.setSelectedPoiIndex}
                        mapRef={logic.mapRef}
                    />
                    {logic.selectedPoiIndex !== null && (
                        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[1000] bg-surface p-3.5 rounded-2xl shadow-xl border border-[#d6ccbf] dark:border-[#4a3f37] flex items-center gap-3.5">
                            <span className="text-xs font-semibold text-textMain flex items-center gap-2">
                                <span>{logic.getFieldByPoiType(logic.localPois[logic.selectedPoiIndex][2])?.icon}</span>
                                <span>{logic.getFieldByPoiType(logic.localPois[logic.selectedPoiIndex][2])?.label}</span>
                            </span>
                            {!readOnly && (
                                <Button variant="danger" size="sm" onClick={() => logic.handleDeletePoi(logic.selectedPoiIndex!)}>
                                    <FaTrash className="text-xs" /> {logic.t('admin_map.editor.delete')}
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </BaseModal>
    );
}
