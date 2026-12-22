import { useTranslation } from 'react-i18next';
import { FaCheckCircle } from 'react-icons/fa';
import type { BillingHistorySectionProps } from '../types';
import { BillingTable } from './BillingTable';

export const BillingHistorySection = ({ history, totalCount, currentPage, totalPages, onPageChange }: BillingHistorySectionProps) => {
  const { t } = useTranslation('db');

  return (
    <section className="flex flex-col gap-3">
      <div className="flex justify-between items-center mb-1">
        <h3 className="font-sans text-lg sm:text-xl m-0 text-textMain font-bold tracking-tight">
          {t('billing.history_title')}
        </h3>
        <div className="text-[0.75rem] text-textSecondary flex items-center gap-1.5 bg-black/5 dark:bg-black/20 px-2.5 py-1 rounded-full border border-transparent font-medium">
          <FaCheckCircle className="text-success" /> {totalCount} {t('billing.transactions')}
        </div>
      </div>
      
      <div className="bg-surface rounded-2xl border border-black/5 dark:border-white/5 overflow-hidden shadow-card sm:min-h-[340px] flex flex-col">
        <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_1fr] px-5 py-3 bg-black/[0.02] dark:bg-white/[0.02] border-b border-black/5 dark:border-white/5 font-sans font-bold text-[0.65rem] uppercase tracking-widest text-textSecondary shrink-0">
          <span>{t('billing.table.date')}</span>
          <span>{t('billing.table.plan')}</span>
          <span>{t('billing.table.amount')}</span>
          <span className="text-right">{t('billing.table.status')}</span>
        </div>
        
        <div className="flex-1">
          <BillingTable history={history} />
        </div>
      </div>
      
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-4 shrink-0">
          <button
            type="button"
            className="bg-surface border border-borderClient text-textMain px-3 py-1.5 rounded-md font-sans text-[0.7rem] font-bold uppercase transition-all cursor-pointer hover:not-disabled:border-primary hover:not-disabled:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            {t('billing.actions.prev')}
          </button>
          <span className="font-sans text-[0.85rem] font-bold text-textSecondary bg-black/5 dark:bg-black/20 px-3 py-1 rounded-md border border-transparent">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            className="bg-surface border border-borderClient text-textMain px-3 py-1.5 rounded-md font-sans text-[0.7rem] font-bold uppercase transition-all cursor-pointer hover:not-disabled:border-primary hover:not-disabled:text-primary disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
          >
            {t('billing.actions.next')}
          </button>
        </div>
      )}
    </section>
  );
};
