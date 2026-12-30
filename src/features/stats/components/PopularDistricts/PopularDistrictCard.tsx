import { FaMapMarkerAlt, FaHome, FaClock } from 'react-icons/fa';
import { useFormat } from '@/shared/hooks/useFormat';
import { smallPhoto } from '@/shared/utils/smallPhoto';
import type { TransformedDistrict } from '@/shared/types/district.types';
import type { SelectedLocation } from '../../types/locationSelector';
import { clickableProps } from '../../utils/clickable';

interface PopularDistrictCardProps {
  readonly district: TransformedDistrict;
  readonly location: SelectedLocation | null;
  readonly onOpen: (district: TransformedDistrict) => void;
}

export default function PopularDistrictCard({ district, location, onOpen }: PopularDistrictCardProps) {
  const { t, formatPrice, getCurrencyInfo, formatDate } = useFormat();

  return (
    <div className="bg-surface rounded-2xl p-3 sm:p-5 flex flex-col gap-3 sm:gap-4 border border-borderClient transition-all shadow-xs hover:shadow-md hover:border-accent dark:bg-white/5 dark:border-white/10 dark:hover:bg-white/10 dark:hover:border-accent dark:hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] group cursor-pointer" {...clickableProps(() => onOpen(district))}>
      <div className="flex flex-row gap-3 sm:gap-4 items-center border-b border-borderClient pb-3 sm:pb-4 dark:border-white/10">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-body overflow-hidden shrink-0 border border-borderClient dark:border-white/10">
          {district.photo_url ? <img src={smallPhoto(district.photo_url)} alt={district.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-xl bg-hover dark:bg-white/5">🏙️</div>}
        </div>
        <div className="min-w-0">
          <h3 className="m-0 font-heading text-base sm:text-lg font-bold text-textMain truncate">{district.name}</h3>
          <div className="text-[0.7rem] sm:text-[0.8rem] text-textSecondary flex items-center gap-1 mt-0.5 sm:mt-1 truncate"><FaMapMarkerAlt className="shrink-0" /> <span className="truncate">{location?.city}</span></div>
        </div>
      </div>
      
      <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center bg-body dark:bg-transparent p-2.5 sm:p-3 rounded-lg border border-borderClient dark:border-white/10 gap-1.5 sm:gap-0">
              <div className="text-xs sm:text-[0.75rem] text-textSecondary font-semibold flex gap-1.5 items-center"><FaHome className="text-textMain shrink-0" /> <span className="truncate">{t('common.fields.propertyPricePerSqm')}</span></div>
              <div className="text-sm sm:text-base font-bold font-heading text-textMain whitespace-nowrap">
                  {formatPrice(district.filterData.general.propertyPrice, getCurrencyInfo(location?.country))}
              </div>
          </div>
      </div>
      <div className="mt-auto pt-2 flex items-center justify-between text-[0.75rem] text-textSecondary">
          <span className="flex items-center gap-1.5"><FaClock /> {t('stats.labels.updated')} {formatDate(district.updated_at, { year: 'numeric', month: 'short', day: 'numeric' }, '-')}</span>
      </div>
    </div>
  );
}
