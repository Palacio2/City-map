import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEyeSlash, FaPlus, FaTrash, FaMapMarkedAlt, FaFolderOpen } from 'react-icons/fa';
import { SearchInput } from '@/features/admin/core/ui/SearchInput';
import type { SidebarListProps } from '../types';

export default function SidebarList({ title, parentName, onAdd, searchPlaceholder, items, selectedItem, onSelect, onMapClick, onDelete, showEyeIcon }: SidebarListProps) {
    const { t } = useTranslation('db');
    const [search, setSearch] = useState('');
    const visibleItems = items.filter(item => item.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <div className="bg-surface border border-[#d6ccbf] dark:border-[#4a3f37] rounded-2xl p-3.5 shadow-xs flex flex-col gap-3">
            <div className="flex justify-between items-center px-1">
                <div className="text-[11px] font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
                    <span>{title}</span>
                    {parentName && <span className="text-primary bg-primary-subtle border border-primary/20 px-2 py-0.5 rounded-md text-[10px] font-semibold">{parentName}</span>}
                </div>
                {onAdd && (
                    <button
                        type="button"
                        aria-label={t('common.add')}
                        onClick={onAdd}
                        className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                        title={t('common.add')}
                    >
                        <FaPlus className="text-[10px]" />
                    </button>
                )}
            </div>
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder={searchPlaceholder} />
            <div className="flex flex-col gap-1 max-h-56 overflow-y-auto pr-1 scrollbar-thin">
                {visibleItems.map(item => {
                    const isSelected = selectedItem?.id === item.id;
                    return (
                        <div
                            key={item.id}
                            className={`group flex justify-between items-center rounded-xl text-xs font-semibold transition-all border ${
                                isSelected
                                    ? 'bg-primary-subtle border-primary/30 text-primary shadow-2xs'
                                    : 'border-transparent hover:bg-hover text-textMain'
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => onSelect(item)}
                                aria-current={isSelected || undefined}
                                className="flex-1 min-w-0 px-3 py-2 text-left rounded-xl cursor-pointer flex items-center gap-2"
                                style={{ opacity: item.is_available === false ? 0.6 : 1 }}
                            >
                                <span className="truncate">{item.name}</span>
                                {showEyeIcon && !item.is_available && <FaEyeSlash className="text-textMuted text-[10px] shrink-0" aria-label={t('admin_dashboard.tab.status_hidden')} />}
                            </button>
                            <div className={`flex items-center gap-1.5 pr-3 transition-opacity shrink-0 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'}`}>
                                {onMapClick && (
                                    <button
                                        type="button"
                                        className="p-1 rounded-lg text-textMuted hover:text-primary hover:bg-surface transition-colors"
                                        onClick={() => onMapClick(item)}
                                        aria-label={`${t('admin_map.tab.overview')}: ${item.name}`}
                                    >
                                        <FaMapMarkedAlt className="text-xs" />
                                    </button>
                                )}
                                {onDelete && (
                                    <button
                                        type="button"
                                        className="p-1 rounded-lg text-textMuted hover:text-rose-600 hover:bg-surface transition-colors"
                                        onClick={() => onDelete(item)}
                                        aria-label={`${t('admin_map.editor.delete')}: ${item.name}`}
                                    >
                                        <FaTrash className="text-[10px]" />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
                {visibleItems.length === 0 && (
                    <div className="py-6 flex flex-col items-center justify-center text-textMuted bg-main/50 rounded-xl border border-dashed border-[#d6ccbf] dark:border-[#4a3f37] gap-1.5">
                        <FaFolderOpen className="text-base opacity-40" />
                        <span className="text-[11px] font-medium">{t('admin_manual.sidebar.no_data')}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
