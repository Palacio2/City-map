import { useTranslation } from 'react-i18next';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const ITEM = 'w-9 h-9 sm:w-10 sm:h-10 rounded-xl border-none flex items-center justify-center text-sm font-semibold transition-colors';
const BUTTON = `${ITEM} bg-transparent text-textSecondary cursor-pointer hover:not-disabled:bg-primary/10 hover:not-disabled:text-primary disabled:opacity-30 disabled:cursor-not-allowed`;

/** The first page, the last one and those next to the current; null stands for a gap. */
const visiblePages = (current: number, total: number): (number | null)[] => {
  const pages = Array.from({ length: total }, (_, index) => index + 1);
  if (total <= 7) return pages;
  const shown = pages.filter(page => page === 1 || page === total || Math.abs(page - current) <= 1);
  return shown.flatMap((page, index) => index > 0 && page - shown[index - 1] > 1 ? [null, page] : [page]);
};

interface PaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
}

export const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  const { t } = useTranslation('db');
  return (
    <div className="flex justify-center items-center gap-0.5 sm:gap-1 pt-3 mt-1 border-t border-borderClient shrink-0">
      <button type="button" className={BUTTON} onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} aria-label={t('billing.actions.prev')}>
        <FaChevronLeft className="text-xs" />
      </button>
      {visiblePages(currentPage, totalPages).map((page, index) => page === null
        ? <span key={`gap-${index}`} aria-hidden="true" className="w-5 text-center text-sm text-textSecondary">…</span>
        : page === currentPage
          ? <span key={page} aria-current="page" className={`${ITEM} bg-primary text-onAccent`}>{page}</span>
          : <button key={page} type="button" className={BUTTON} onClick={() => onPageChange(page)}>{page}</button>)}
      <button type="button" className={BUTTON} onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label={t('billing.actions.next')}>
        <FaChevronRight className="text-xs" />
      </button>
    </div>
  );
};
