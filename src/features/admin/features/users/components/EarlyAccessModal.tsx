import { FaDownload, FaTrash } from 'react-icons/fa';
import BaseModal from '@/features/admin/core/ui/BaseModal';
import { Button } from '@/features/admin/core/ui/Button';
import DataTable, { type Column } from '@/features/admin/core/ui/DataTable';
import { Loader } from '@/features/admin/core/ui/Loader';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { useEarlyAccessList } from '../hooks/useEarlyAccessList';
import type { EarlyAccessRow } from '../types/signups.types';

interface EarlyAccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    canDelete: boolean;
    t: TranslateFn;
}

export default function EarlyAccessModal({ isOpen, onClose, canDelete, t }: EarlyAccessModalProps) {
    const list = useEarlyAccessList(isOpen, t);

    const columns: Column<EarlyAccessRow>[] = [
        { header: t('admin_users.signups.col_email'), accessor: 'email' },
        { header: t('admin_users.signups.col_plan'), render: row => row.plan ? t(`subscription.plans.${row.plan}.name`) : '—' },
        { header: t('admin_users.signups.col_note'), wide: true, render: row => <span className="whitespace-pre-wrap break-words">{row.note ?? '—'}</span> },
        { header: t('admin_users.signups.col_date'), render: row => new Date(row.created_at).toLocaleDateString() },
        ...(canDelete ? [{
            header: '',
            render: (row: EarlyAccessRow) => (
                <button
                    type="button"
                    onClick={() => list.deleteRow(row)}
                    disabled={list.isDeleting}
                    aria-label={`${t('admin_users.promo_modal.delete_btn')}: ${row.email}`}
                    className="w-8 h-8 flex items-center justify-center text-textMuted hover:text-rose-600 rounded-xl disabled:opacity-30"
                >
                    <FaTrash className="text-xs" />
                </button>
            )
        }] : [])
    ];

    return (
        <BaseModal
            isOpen={isOpen}
            onClose={onClose}
            title={`${t('admin_users.signups.title')} (${list.rows.length})`}
            maxWidth="860px"
            actions={<Button variant="primary" disabled={!list.rows.length} onClick={list.exportCsv}><FaDownload /> {t('admin_users.signups.export')}</Button>}
        >
            {list.isError ? (
                <div role="alert" className="p-4 text-danger">
                    {t('admin_users.signups.load_error')} <Button onClick={list.retry}>{t('admin_users.promo_modal.retry')}</Button>
                </div>
            ) : list.isLoading ? <Loader /> : (
                <DataTable columns={columns} data={list.rows} emptyMessage={t('admin_users.signups.empty')} />
            )}
        </BaseModal>
    );
}
