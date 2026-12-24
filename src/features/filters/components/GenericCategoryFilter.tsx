import { memo, useMemo } from 'react';
import FilterSection from './FilterSection';
import type { GenericCategoryFilterProps } from '../types';

const GenericCategoryFilter = memo(({
  categoryConfig,
  values,
  onChange,
  isFree,
  isRealtor
}: GenericCategoryFilterProps) => {
  const filtersForSection = useMemo(() => categoryConfig.fields.map(f => {
    const isLocked = Boolean((isFree && f.isPremiumField) || (f.isRealtorOnly && !isRealtor));
    return { name: f.key, dbKey: f.dbKey, type: f.type, disabled: isLocked, locked: isLocked };
  }), [categoryConfig, isFree, isRealtor]);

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
