import { useTranslation } from 'react-i18next';

const BUTTON_CLASSES = 'w-8 h-8 rounded-full border border-borderClient flex items-center justify-center text-textMain text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:not-disabled:border-accent hover:not-disabled:bg-accent hover:not-disabled:text-white cursor-pointer';

interface PaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
}

export const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  const { t } = useTranslation('db');
  return (
    <div className="flex justify-center items-center gap-3 pt-3 mt-1 border-t border-borderClient bg-surface shrink-0 px-4 sm:px-0">
      <button
        type="button"
        className={BUTTON_CLASSES}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label={t('billing.actions.prev')}
      >
        ←
      </button>
      <span className="font-semibold text-xs text-textSecondary">
        {currentPage} / {totalPages}
      </span>
      <button
        type="button"
        className={BUTTON_CLASSES}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label={t('billing.actions.next')}
      >
        →
      </button>
    </div>
  );
};
