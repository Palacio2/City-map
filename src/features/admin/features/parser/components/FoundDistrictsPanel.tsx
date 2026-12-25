import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaSearch, FaPlus, FaTrash } from 'react-icons/fa';
import { Button } from '@/features/admin/core/ui/Button';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useParserContext } from '../context/useParserContext';
import { filterByName } from '../utils/filterByName';

export default function FoundDistrictsPanel() {
    const { logic: { foundDistrictsOSM: foundDistricts, loading, scanOSM, createDistrictsInDb, hideFoundDistricts } } = useParserContext();
    const { t } = useTranslation('db');
    const { canDo } = useActionGuard();
    const [search, setSearch] = useState('');
    const visibleDistricts = filterByName(foundDistricts, search);

    return (
        <div className="min-w-0 flex flex-col gap-3">
            <div className="flex justify-between items-center flex-wrap gap-2">
                <div>
                    <h4 className="m-0 text-xs font-bold text-textMain flex items-center gap-1.5">
                        <span>{t('admin_parser.districts.found_osm')}</span>
                        <span className="bg-primary-subtle text-primary border border-primary/20 text-xs tabular-nums font-bold px-1.5 py-0.5 rounded-md">
                            {foundDistricts.length}
                        </span>
                    </h4>
                    <p className="text-xs text-textMuted m-0 mt-0.5 font-medium">
                        {t('admin_parser.districts.found_subtitle')}
                    </p>
                </div>
                {canDo('parser.scan_osm') && (
                    <Button variant="primary" size="sm" onClick={scanOSM} disabled={loading}>
                        {loading ? (
                            <FaSearch className="text-xs animate-spin" />
                        ) : (
                            <FaSearch className="text-xs" />
                        )}
                        {loading ? t('common.loading') : t('admin_parser.districts.scan_osm')}
                    </Button>
                )}
            </div>
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('admin_parser.districts.search')} />
            <div className="flex-1 min-h-[200px] max-h-[300px] overflow-y-auto border border-border rounded-xl bg-surface scrollbar-thin p-1">
                {visibleDistricts.length > 0 ? (
                    <div className="flex flex-col gap-0.5">
                        {visibleDistricts.map(d => (
                            <div key={d.name} className="flex justify-between items-center px-3 py-1.5 hover:bg-hover rounded-lg group transition-colors text-xs text-textMain">
                                <span className="font-semibold truncate">{d.name}</span>
                                <div className="flex items-center gap-1 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 transition-opacity shrink-0">
                                    {canDo('parser.create_districts') && (
                                        <button
                                            onClick={() => createDistrictsInDb([d])}
                                            disabled={loading}
                                            className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-emerald-600 hover:bg-emerald-500/10 rounded-xl transition-colors"
                                            title={t('admin_parser.districts.add_to_db')}
                                        >
                                            <FaPlus className="text-xs" />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => hideFoundDistricts([d.name])}
                                        disabled={loading}
                                        className="w-9 h-9 inline-flex items-center justify-center shrink-0 text-textMuted hover:text-rose-600 hover:bg-rose-500/10 rounded-xl transition-colors"
                                        title={t('admin_parser.districts.hide')}
                                    >
                                        <FaTrash className="text-xs" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center text-textMuted text-sm p-4 text-center">
                        {foundDistricts.length === 0 ? t('admin_parser.districts.scan_prompt') : t('admin_parser.districts.not_found')}
                    </div>
                )}
            </div>
            {visibleDistricts.length > 0 && (
                <Button variant="success" size="sm" onClick={() => createDistrictsInDb(visibleDistricts)} disabled={loading} className="w-full">
                    <FaPlus className="text-xs" /> {t('admin_parser.districts.add_filtered')}
                </Button>
            )}
        </div>
    );
}
