import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { Button } from '@/features/admin/core/ui/Button';

interface TablePaginationProps {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    t: TranslateFn;
}

export default function TablePagination({ page, totalPages, onPageChange, t }: TablePaginationProps) {
    if (totalPages <= 1) return null;

    return (
        <div className="flex justify-between items-center p-3 bg-surface border-t border-border">
            <Button
                size="sm"
                variant="cancel"
                aria-label={t('billing.actions.prev')}
                onClick={() => onPageChange(page - 1)}
                disabled={page === 1}
            >
                <FaChevronLeft className="text-xs" />
            </Button>
            <span className="text-[11px] text-textMuted font-bold">
                {page} / {totalPages}
            </span>
            <Button
                size="sm"
                variant="cancel"
                aria-label={t('billing.actions.next')}
                onClick={() => onPageChange(page + 1)}
                disabled={page === totalPages}
            >
                <FaChevronRight className="text-xs" />
            </Button>
        </div>
    );
}
