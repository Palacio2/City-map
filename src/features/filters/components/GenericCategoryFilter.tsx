import { memo, useMemo } from 'react';
import FilterSection from './FilterSection';
import type { GenericCategoryFilterProps } from '../types';

const GenericCategoryFilter = memo(({
  categoryConfig,
  values,
  onChange,
  isGuest,
  isRealtor
}: GenericCategoryFilterProps) => {
  const filtersForSection = useMemo(() => categoryConfig.fields.map(f => {
    const locked = isGuest && (f.isPremiumField || f.isRealtorOnly) ? 'account' as const : f.isRealtorOnly && !isRealtor ? 'plan' as const : undefined;
    return { name: f.key, dbKey: f.dbKey, type: f.type, disabled: Boolean(locked), locked };
  }), [categoryConfig, isGuest, isRealtor]);

  return (
    <FilterSection
      categoryConfig={categoryConfig}
      filters={filtersForSection}
      values={values}
      onChange={onChange}
    />
  );
});

GenericCategoryFilter.displayName = 'GenericCategoryFilter';
export default GenericCategoryFilter;
