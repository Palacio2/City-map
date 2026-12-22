import { useMemo } from 'react';
import type { IconType } from 'react-icons';
import { FaSyncAlt, FaTimes, FaLayerGroup, FaMapPin, FaDrawPolygon } from 'react-icons/fa';
import { CustomSelect, SelectOption } from '@/shared/ui/CustomSelect';
import type { MapTabLogic } from '../hooks/useMapTab';
import type { MapLayer } from '../types';

export default function MapToolbar({ logic }: { logic: MapTabLogic }) {
    const { t, countries, cities } = logic;

    const countryOptions: SelectOption[] = useMemo(() => [
        { value: '', label: t('admin_map.tab.country') },
        ...countries.map(c => ({ value: c, label: c }))
    ], [countries, t]);

    const cityOptions: SelectOption[] = useMemo(() => [
        { value: '', label: t('admin_map.tab.city') },
        ...cities.map(c => ({ value: c.id, label: c.name }))
    ], [cities, t]);

    const LAYERS: { id: MapLayer; label: string; Icon: IconType }[] = [
        { id: 'polygons', label: t('admin_map.tab.layer_polygons'), Icon: FaDrawPolygon },
        { id: 'markers', label: t('admin_map.tab.layer_markers'), Icon: FaMapPin },
        { id: 'all', label: t('admin_map.tab.layer_all'), Icon: FaLayerGroup }
    ];

    return (
        <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 z-30 flex flex-col lg:flex-row gap-2.5 lg:items-center lg:justify-between pointer-events-none">

            {/* Вибір міста/країни */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-surface p-2 rounded-2xl border border-border shadow-md pointer-events-auto w-full lg:w-auto">
                <div className="w-full sm:w-44">
                    <CustomSelect
                        options={countryOptions}
                        value={logic.selectedCountry}
                        onChange={(val) => { logic.setSelectedCountry(val as string); logic.setSelectedCity(''); }}
                        size="sm"
                    />
                </div>
                <div className="w-full sm:w-48">
                    <CustomSelect
                        options={cityOptions}
                        value={logic.selectedCity}
                        onChange={(val) => logic.setSelectedCity(val as string)}
                        disabled={!logic.selectedCountry}
                        size="sm"
                    />
                </div>
            </div>

            {/* Перемикач шарів та кнопки дій */}
            <div className="flex items-center justify-between sm:justify-end gap-2 bg-surface p-1.5 sm:p-2 rounded-2xl border border-border shadow-md pointer-events-auto self-end lg:self-auto w-full sm:w-auto">
                <div className="flex bg-main p-0.5 sm:p-1 rounded-xl border border-border gap-0.5">
                    {LAYERS.map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => logic.setActiveLayer(id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                logic.activeLayer === id ? 'bg-surface text-primary border border-border shadow-2xs font-bold' : 'text-textMuted hover:text-textMain'
                            }`}
                            title={label}
                        >
                            <Icon className="text-xs shrink-0" />
                            <span className="hidden sm:inline">{label}</span>
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={logic.fetchMapData}
                        disabled={!logic.selectedCity || logic.loadingMap}
                        className="p-2 bg-surface border border-border text-textMuted rounded-xl hover:text-primary hover:border-primary/40 transition-colors shadow-2xs disabled:opacity-35 cursor-pointer"
                        title={t('admin_map.tab.refresh')}
                    >
                        <FaSyncAlt className={`text-xs ${logic.loadingMap ? 'animate-spin text-primary' : ''}`} />
                    </button>
                    <button
                        type="button"
                        onClick={logic.resetFilters}
                        disabled={!logic.selectedCountry}
                        className="p-2 bg-surface border border-border text-textMuted rounded-xl hover:text-rose-600 hover:border-rose-500/40 transition-colors shadow-2xs disabled:opacity-35 cursor-pointer"
                        title={t('common.reset')}
                    >
                        <FaTimes className="text-xs" />
                    </button>
                </div>
            </div>
        </div>
    );
}
