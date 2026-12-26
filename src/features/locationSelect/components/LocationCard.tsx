import { useTranslation } from 'react-i18next';
import { FaArrowRight, FaMapMarkerAlt } from 'react-icons/fa';
import { CITY_SHAPES } from '../data/cityShapes';
import type { LocationCardProps } from '../types';

/** The outline of the city itself; a city without one yet shows its first letter. */
const CityMark = ({ city }: { readonly city: string }) => {
  const shape = CITY_SHAPES[city];
  if (!shape) return <span aria-hidden="true" className="font-heading text-2xl font-bold text-primary">{city.charAt(0)}</span>;
  return (
    <svg aria-hidden="true" viewBox="-1 -1 50 50" className="w-full h-full text-primary">
      <path d={shape} fill="currentColor" fillOpacity={0.14} stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  );
};

export const LocationCard = ({ item, onClick, onReach }: LocationCardProps) => {
  const { t } = useTranslation('db');
  const displayTag = item.districtsCount ? t('city.districts_total', { count: item.districtsCount }) : null;

  return (
    <button
      type="button"
      onClick={() => onClick(item.country, item.city)}
      onPointerEnter={() => onReach(item.country, item.city)}
      onFocus={() => onReach(item.country, item.city)}
      className="group relative flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-surface border border-borderClient hover:border-primary/50 shadow-xs hover:shadow-lg transition-all duration-300 text-left cursor-pointer hover:-translate-y-1 overflow-hidden"
    >
      {/* Subtle hover gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

      <div className="relative z-10 flex items-start justify-between gap-2 mb-3">
        <div className="w-14 h-14 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <CityMark city={item.city} />
        </div>

        {displayTag && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-subtle text-primary shrink-0 flex items-center gap-1">
            {item.districtsCount ? <FaMapMarkerAlt className="text-[9px]" /> : null}
            {displayTag}
          </span>
        )}
      </div>

      <div className="relative z-10">
        <h3 className="text-base sm:text-lg font-bold text-textMain group-hover:text-primary transition-colors leading-tight mb-1">
          {item.city}
        </h3>
        <div className="flex items-center justify-between text-xs text-textSecondary font-medium">
          <span>{item.country}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-primary opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-x-0 transition-all duration-200">
            {t('city.open')} <FaArrowRight className="text-[10px]" />
          </span>
        </div>
      </div>
    </button>
  );
};
