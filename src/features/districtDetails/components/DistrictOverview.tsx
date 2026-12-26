import { useTranslation } from 'react-i18next';
import type { TransformedDistrict } from '@/shared/types/district.types';
import type { DistrictView } from '../types';
import { LivingScores } from './LivingScores';
import { StatsGrid } from './StatsGrid';

interface DistrictOverviewProps {
  readonly district: TransformedDistrict;
  readonly selectedCategory: string | null;
  readonly view: DistrictView;
  readonly onViewChange: (view: DistrictView) => void;
}

const VIEWS: DistrictView[] = ['scores', 'figures'];

/** Scores with explanations or the plain figures. A district without the new scores has only the figures. */
export const DistrictOverview = ({ district, selectedCategory, view, onViewChange }: DistrictOverviewProps) => {
  const { t } = useTranslation('db');
  const scores = district.scores ?? [];
  // A category opened from the favourites asks for its figures.
  const isSwitchable = scores.length > 0 && !selectedCategory;

  return (
    <>
      {isSwitchable && (
        <div role="group" aria-label={t('district.views.label')} className="flex w-full sm:w-fit mb-4 md:mb-6 p-1 gap-1 rounded-xl bg-hover dark:bg-white/5 border border-borderClient dark:border-white/10">
          {VIEWS.map(item => (
            <button
              key={item}
              type="button"
              aria-pressed={view === item}
              onClick={() => onViewChange(item)}
              className={`flex-1 sm:flex-none min-h-[44px] px-5 rounded-lg border-none cursor-pointer font-body text-sm font-semibold transition-colors ${view === item ? 'bg-primary text-[var(--on-accent)] shadow-xs' : 'bg-transparent text-textSecondary hover:text-textMain'}`}
            >
              {t(`district.views.${item}`)}
            </button>
          ))}
        </div>
      )}
      {isSwitchable && view === 'scores'
        ? <LivingScores scores={scores} country={district.country} />
        : <StatsGrid country={district.country} filterData={district.filterData} selectedCategory={selectedCategory} />}
    </>
  );
};
