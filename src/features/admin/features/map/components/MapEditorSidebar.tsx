import { useMemo } from 'react';
import { FaMousePointer } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { CustomSelect, SelectOption } from '@/shared/ui/CustomSelect';
import type { MapEditorLogic } from '../hooks/useMapEditor';
import { countPoisOfField } from '../utils/poiCounts';

interface MapEditorSidebarProps {
    logic: MapEditorLogic;
    readOnly?: boolean;
}

export default function MapEditorSidebar({ logic, readOnly }: MapEditorSidebarProps) {
    const { t, poiFields } = logic;
    const poiOptions: SelectOption[] = useMemo(() => [
        { value: '', label: t('admin_map.editor.select_type') },
        ...poiFields.map(f => ({ value: f.key, label: f.label || f.key, icon: f.icon }))
    ], [poiFields, t]);

    return (
        <div className="w-full md:w-80 bg-surface border-r border-[#d6ccbf] dark:border-[#4a3f37] flex flex-col h-auto md:h-full z-10 overflow-y-auto scrollbar-thin">
            {!readOnly && (
                <div className="p-4 border-b border-[#d6ccbf] dark:border-[#4a3f37] bg-main/50 flex flex-col gap-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-textMuted">{logic.t('admin_map.editor.adding_poi')}</span>
                    <CustomSelect options={poiOptions} value={logic.newPoiType} onChange={(val) => logic.setNewPoiType(String(val))} size="sm" />
                    <Button variant={logic.isAddingMode ? 'danger' : 'primary'} size="sm" disabled={!logic.newPoiType} onClick={() => logic.setIsAddingMode(!logic.isAddingMode)} className="w-full mt-1">
                        {logic.isAddingMode ? logic.t('admin_map.editor.cancel') : <><FaMousePointer className="text-xs" /> {logic.t('admin_map.editor.click_map')}</>}
                    </Button>
                </div>
            )}
            <div className="p-4 flex flex-col gap-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-textMuted">{logic.t('admin_map.editor.legend_filters')}</span>
                {logic.metricGroups.map(group => {
                    const groupPois = group.fields
                        .map(field => ({ ...field, count: countPoisOfField(logic.localPois, field.key) }))
                        .filter(field => field.count > 0);

                    if (groupPois.length === 0) return null;
                    return (
                        <div key={group.id} className="flex flex-col gap-1">
                            <span className="text-[10px] font-mono text-textMuted uppercase font-bold">{group.title}</span>
                            {groupPois.map(field => (
                                <button key={field.key} onClick={() => logic.handleFilterToggle(field.key)} className={`flex items-center justify-between p-2 rounded-xl border text-xs text-left transition-all ${logic.activeFilters[field.key] !== false ? 'bg-primary-subtle border-primary/30 text-primary font-semibold' : 'bg-surface border-[#d6ccbf] dark:border-[#4a3f37] text-textMuted opacity-60'}`}>
                                    <span className="flex items-center gap-2 truncate"><span>{field.icon}</span><span className="truncate">{field.label}</span></span>
                                    <span className="font-mono text-[11px] shrink-0 ml-1 font-bold">{field.count}</span>
                                </button>
                            ))}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
