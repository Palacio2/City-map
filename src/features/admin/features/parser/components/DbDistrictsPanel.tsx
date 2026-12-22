import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaTrash, FaCheckSquare, FaSquare, FaUpload } from 'react-icons/fa';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useParserContext } from '../context/useParserContext';
import { filterByName } from '../utils/filterByName';

export default function DbDistrictsPanel() {
    const {
        logic: { dbDistricts, loading, deleteDbDistrict, importBoundariesGeoJSON },
        selectedDistrictIds: selectedIds, toggleDistrictSelection, toggleSelectAll
    } = useParserContext();
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const [search, setSearch] = useState('');
    const [fileUploadKey, setFileUploadKey] = useState(Date.now());
    const visibleDistricts = filterByName(dbDistricts, search);
    const allSelected = dbDistricts.length > 0 && dbDistricts.every(d => selectedIds.includes(d.id));

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            importBoundariesGeoJSON(file);
            setFileUploadKey(Date.now());
        }
    };

    return (
        <div className="p-4 flex flex-col gap-3 bg-surface">
            <div className="flex justify-between items-center flex-wrap gap-2">
                <div>
                    <h4 className="m-0 text-xs font-bold text-textMain flex items-center gap-1.5">
                        <span>{t('admin_parser.districts.in_db')}</span>
                        <span className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md">
                            {dbDistricts.length}
                        </span>
                    </h4>
                    <p className="text-[11px] text-textMuted m-0 mt-0.5 font-medium">
                        {t('admin_parser.districts.db_subtitle')}
                    </p>
                </div>
                {canDo('parser.import_geojson') && (
                    <div className="flex gap-2">
                        <input type="file" accept=".geojson,application/geo+json" id="geojson-upload" className="hidden" onChange={handleFileUpload} key={fileUploadKey} />
                        <label
                            htmlFor="geojson-upload"
                            title={t('admin_parser.districts.import_geojson_tooltip')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#d6ccbf] dark:border-[#4a3f37] text-xs font-semibold cursor-pointer transition-colors shadow-2xs ${
                                loading
                                    ? 'bg-main text-textMuted pointer-events-none'
                                    : 'bg-surface text-textMain hover:bg-hover hover:border-primary/40'
                            }`}
                        >
                            <FaUpload className="text-[10px]" /> {t('admin_parser.districts.import_geojson')}
                        </label>
                    </div>
                )}
            </div>
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('admin_parser.districts.search')} />
            <div className="flex-1 min-h-[200px] max-h-[300px] overflow-y-auto border border-[#d6ccbf] dark:border-[#4a3f37] rounded-xl bg-surface scrollbar-thin p-1">
                <div className="px-3 py-1.5 border-b border-[#d6ccbf] dark:border-[#4a3f37] mb-1 sticky top-0 bg-surface/90 backdrop-blur-xs z-10">
                    <button
                        type="button"
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity text-xs font-bold text-textMain"
                        onClick={() => toggleSelectAll(!allSelected)}
                    >
                        <span className={allSelected ? 'text-primary' : 'text-textMuted'}>
                            {allSelected ? <FaCheckSquare className="text-xs" /> : <FaSquare className="text-xs" />}
                        </span>
                        <span>{t('admin_parser.districts.select_all')}</span>
                    </button>
                </div>
                {visibleDistricts.length > 0 ? (
                    <div className="flex flex-col gap-0.5">
                        {visibleDistricts.map(d => {
                            const isSelected = selectedIds.includes(d.id);
                            return (
                                <div
                                    key={d.id}
                                    className={`flex justify-between items-center px-3 py-1.5 rounded-lg cursor-pointer transition-colors text-xs group ${
                                        isSelected ? 'bg-primary-subtle font-semibold text-primary' : 'hover:bg-hover text-textMain'
                                    }`}
                                    onClick={() => toggleDistrictSelection(d.id)}
                                >
                                    <div className="flex items-center gap-2 truncate">
                                        <span className={isSelected ? 'text-primary' : 'text-textMuted'}>
                                            {isSelected ? <FaCheckSquare className="text-xs" /> : <FaSquare className="text-xs" />}
                                        </span>
                                        <span className="truncate">{d.name}</span>
                                    </div>
                                    {canDo('parser.delete_districts') && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteDbDistrict(d.id); }}
                                            disabled={loading}
                                            className="p-1 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-md transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                                            title={t('admin_parser.districts.delete_permanent')}
                                        >
                                            <FaTrash className="text-[10px]" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-20 text-textMuted text-xs italic p-4 text-center">
                        {dbDistricts.length === 0 ? t('admin_parser.districts.empty_db') : t('admin_parser.districts.not_found')}
                    </div>
                )}
            </div>
        </div>
    );
}
