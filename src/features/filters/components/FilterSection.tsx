import { memo, useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PAYMENTS_ENABLED } from '@shared/siteConfig';
import { FaChevronDown } from 'react-icons/fa';
import { CategoryIcon } from '@/shared/ui/CategoryIcon';
import { isFilterActive } from '@shared/planRules';
import type { FilterSectionProps } from '../types';
import FilterInput from './FilterInput';

const FilterSection = memo(({
  categoryConfig,
  filters = [],
  values = {},
  onChange
}: FilterSectionProps) => {
  const { t } = useTranslation('db');
  const [isOpen, setIsOpen] = useState(false);
  const sectionId = useId();

  const activeCount = filters.filter((f) => isFilterActive(values[f.name])).length;

  return (
    <div className={`transition-all duration-300 border-b border-borderClient last:border-0 ${isOpen ? 'py-1.5' : 'py-0.5'}`}>
      <button
        className="w-full py-2.5 px-4 flex items-center justify-between cursor-pointer border-none bg-transparent group"
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3.5 flex-1 min-w-0 pr-2">
          <div className="shrink-0 flex items-center justify-center w-9 h-9 bg-accent/10 text-accent rounded-xl transition-transform duration-300 group-hover:scale-105">
            <CategoryIcon categoryKey={categoryConfig.key} fallbackIcon={categoryConfig.icon || '📌'} />
          </div>

          <span className={`shrink min-w-0 text-left truncate text-[1rem] font-semibold transition-colors ${isOpen ? 'text-textMain' : 'text-textMain/70 group-hover:text-textMain'}`}>
            {t(`groups.${categoryConfig.key}`, { defaultValue: categoryConfig.labelKey || categoryConfig.key })}
          </span>
        </div>
        {activeCount > 0 && (
          <span className="shrink-0 mr-2 min-w-6 h-6 px-1.5 rounded-full bg-accent text-onAccent text-xs leading-none tabular-nums font-bold flex items-center justify-center">
            {activeCount}
          </span>
        )}
        <div className={`shrink-0 flex items-center justify-center w-7 h-7 rounded-full transition-colors ${isOpen ? 'bg-borderClient' : 'bg-transparent'}`}>
          <FaChevronDown className={`text-textSecondary text-[11px] transition-transform duration-300 ${isOpen ? 'rotate-180 text-textMain' : ''}`} />
        </div>
      </button>

      {/* Content wrapper with grid animation */}
      <div
        className={`grid ${isOpen ? '' : 'invisible'} transition-all duration-300 ease-in-out`}
        style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col px-4 pb-3 pt-1">
            {filters.map((filter) => {
              const labelId = `${sectionId}-${filter.name}`;
              return (
                <div
                  className="flex w-full py-2.5 items-center justify-between gap-3"
                  key={filter.name}
                >
                  <div className="flex items-center gap-2 shrink-0 min-w-0">
                    {filter.locked && (
                      <span title={t(PAYMENTS_ENABLED ? 'filters.locked_plan' : 'filters.locked_account')} className="text-accent opacity-90 shrink-0">
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"></path></svg>
                      </span>
                    )}
                    <label id={labelId} className={`m-0 text-[0.95rem] lg:text-[0.85rem] font-medium truncate ${filter.disabled ? 'text-textSecondary opacity-50' : 'text-textMain'}`}>
                      {t(`common.fields.${filter.name}`, { defaultValue: t(filter.name) })}
                    </label>
                  </div>
                  <div className="flex-1 flex justify-end min-w-[80px]">
                    <FilterInput
                      filter={filter}
                      value={values[filter.name]}
                      labelId={labelId}
                      onChange={(value) => onChange?.(categoryConfig.key, { [filter.name]: value })}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
});

FilterSection.displayName = 'FilterSection';
export default FilterSection;
