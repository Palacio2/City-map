import { FaTag, FaTrash } from 'react-icons/fa';
import DataTable, { type Column } from '@/features/admin/core/ui/DataTable';
import { Button } from '@/features/admin/core/ui/Button';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { PromoCode } from '../types';

interface PromoCodesTableProps {
    codes: PromoCode[];
    isLoading: boolean;
    isError: boolean;
    isDeleting: boolean;
    onRetry: () => void;
    onDelete: (promoId: string, codeName: string) => void;
    t: TranslateFn;
}

export default function PromoCodesTable({ codes, isLoading, isError, isDeleting, onRetry, onDelete, t }: PromoCodesTableProps) {
    const columns: Column<PromoCode>[] = [
        {
            header: t('admin_users.promo_modal.col_code'),
            render: c => (
                <div className="flex items-center gap-2">
                    <FaTag className="text-emerald-500/50 text-[10px]" />
                    <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1.5 rounded-lg border border-emerald-500/20 text-xs tracking-wider shadow-2xs">
                        {c.code}
                    </span>
                </div>
            )
        },
        {
            header: t('admin_users.promo_modal.col_discount'),
            render: c => (
                <span className="inline-flex items-center gap-1 font-extrabold text-textMain bg-main/50 px-2.5 py-1 rounded-lg border border-border text-xs">
                    <span className="text-textMuted text-[10px]">%</span> {c.coupon?.percent_off}
                </span>
            )
        },
        {
            header: t('admin_users.promo_modal.col_duration'),
            render: c => <span className="text-textMuted font-mono font-semibold uppercase text-[10px] tracking-widest bg-main/30 px-2 py-1 rounded-md">{c.coupon?.duration}</span>
        },
        {
            header: t('admin_users.promo_modal.col_uses'),
            render: c => <span className="font-mono font-bold text-textMain text-sm">{c.times_redeemed} <span className="text-[9px] text-textMuted font-sans uppercase ml-0.5">{t('admin_users.promo.times')}</span></span>
        },
        {
            header: '',
            render: c => (
                <div className="flex justify-end">
                    <button
                        onClick={() => onDelete(c.id, c.code)}
                        disabled={isDeleting}
                        className="w-8 h-8 flex items-center justify-center text-textMuted hover:text-rose-600 hover:bg-rose-500/15 rounded-xl transition-all cursor-pointer active:scale-95 disabled:opacity-30 border border-transparent hover:border-rose-500/30"
                        title={t('admin_users.promo_modal.delete_btn')}
                    >
                        <FaTrash className="text-[11px]" />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="max-h-64 overflow-y-auto rounded-2xl sm:rounded-3xl border border-border shadow-2xs bg-surface scrollbar-thin">
            {isError ? (
                <div role="alert" className="p-4 text-danger">
                    {t('admin_users.promo_modal.load_error')}
                    <Button onClick={onRetry}>{t('admin_users.promo_modal.retry')}</Button>
                </div>
            ) : isLoading ? (
                <div className="flex flex-col items-center justify-center p-10 gap-3 text-textMuted">
                    <div className="w-6 h-6 border-2 border-border border-t-emerald-500 rounded-full animate-spin" />
                    <span className="text-[11px] font-bold uppercase tracking-wider">{t('common.loading')}</span>
                </div>
            ) : (
                <DataTable
                    columns={columns}
                    data={codes}
                    emptyMessage={t('admin_users.promo_modal.empty')}
                />
            )}
        </div>
    );
}
