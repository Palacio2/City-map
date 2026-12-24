import { FaKey, FaHome, FaArrowRight, FaTrash, FaClock } from 'react-icons/fa';
import { RENT_PRICES_ENABLED } from '@shared/siteConfig';
import { useFormat } from '@/shared/hooks/useFormat';
import type { TrackedDistrict } from '../../types';
import { clickableProps } from '../../utils/clickable';

interface TrackedDistrictCardProps {
  readonly item: TrackedDistrict;
  readonly onOpen: (item: TrackedDistrict) => void;
  readonly onDelete: (id: string) => void;
}

export default function TrackedDistrictCard({ item, onOpen, onDelete }: TrackedDistrictCardProps) {
  const { t, formatPrice, getCurrencyInfo, formatDate } = useFormat();

  return (
    <div className="bg-surface rounded-2xl p-3 sm:p-5 flex flex-col gap-3 sm:gap-4 border border-borderClient transition-all shadow-xs hover:shadow-md hover:border-accent dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 dark:hover:border-accent dark:hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] group cursor-pointer" {...clickableProps(() => onOpen(item))}>
      
      <div className="mb-2 sm:mb-4 border-b border-dashed border-borderClient dark:border-white/10 pb-3 sm:pb-4 flex justify-between items-start">
        <div className="flex flex-col gap-0.5 sm:gap-1 min-w-0 pr-2">
          <h3 className="text-sm sm:text-lg font-bold text-textMain font-heading m-0 truncate">{item.district}</h3>
          <span className="text-[0.65rem] sm:text-sm text-textSecondary truncate">{item.city}, {item.country}</span>
        </div>
        <button className="bg-transparent border border-transparent cursor-pointer p-2 rounded-lg flex items-center justify-center transition-all text-textSecondary hover:bg-danger/10 hover:text-danger" aria-label={t('stats.actions.delete')} onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}>
            <FaTrash />
        </button>
      </div>
      
      <div className="flex flex-col gap-3 sm:gap-3 mb-2 sm:mb-4 bg-body dark:bg-transparent p-2.5 sm:p-0 rounded-lg border border-borderClient sm:border-transparent dark:border-white/10 sm:dark:border-transparent">
        {RENT_PRICES_ENABLED && <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 sm:gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[0.65rem] sm:text-sm text-textSecondary font-medium uppercase tracking-wide truncate">
            <FaKey className="text-accent text-[0.65rem] sm:text-sm shrink-0" /> 
            <span className="truncate">{t('common.fields.average_rent_price')}</span>
          </div>
          <span className="font-bold text-textMain text-sm sm:text-base font-heading whitespace-nowrap">
              {formatPrice(item.rental_price ?? item.avg_price_rent, getCurrencyInfo(item.country))}
          </span>
        </div>}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 sm:gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-[0.65rem] sm:text-sm text-textSecondary font-medium uppercase tracking-wide truncate">
            <FaHome className="text-success text-[0.65rem] sm:text-sm shrink-0" /> 
            <span className="truncate">{t('common.fields.propertyPricePerSqm')}</span>
          </div>
          <span className="font-bold text-textMain text-sm sm:text-base font-heading whitespace-nowrap">
              {formatPrice(item.sale_price ?? item.avg_price_sqm, getCurrencyInfo(item.country))}
          </span>
        </div>
      </div>
      
      <div className="mt-auto flex justify-between items-center pt-2 sm:pt-3 border-t border-borderClient dark:border-white/10">
          <div className="flex items-center gap-1.5 text-[0.6rem] sm:text-xs text-textSecondary truncate pr-2">
            <FaClock className="text-textSecondary shrink-0" />
            <span className="truncate">{t('stats.labels.updated')} {formatDate(item.updated_at || item.created_at, { day: 'numeric', month: 'short', year: 'numeric' }, t('stats.labels.date_unknown'))}</span>
          </div>
          <div className="text-accent flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-accent/10 transition-all text-[0.6rem] sm:text-xs group-hover:bg-accent group-hover:text-onAccent group-hover:translate-x-1 shrink-0">
            <FaArrowRight />
          </div>
      </div>
    </div>
  );
}
