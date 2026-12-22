import type { Filters, FilterValue } from '../types';

/** Must agree with prepareDistrictFilters in supabase/functions/_shared/districtSearch.ts. */
export const isFilterActive = (value: FilterValue): boolean =>
  value !== undefined && value !== null && value !== '' && value !== false && value !== 'any';

export const countActiveFilters = (filters: Filters): number =>
  Object.values(filters).reduce((count, section) => count + Object.values(section).filter(isFilterActive).length, 0);
