import { isFilterActive } from '@/features/filters/utils/filterLogic';
import type { Filters, FilterValue } from '@/features/filters/types';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

/** Flattens the panel state into the { dbKey: value } map that get-districts expects. */
export const toSearchFilters = (filters: Filters, config: DynamicDistrictConfig | null): Record<string, FilterValue> =>
  Object.fromEntries(Object.entries(filters).flatMap(([group, values]) =>
    Object.entries(values)
      .filter(([, value]) => isFilterActive(value))
      .map(([key, value]) => [config?.[group]?.fields.find(field => field.key === key)?.dbKey ?? key, value])
  ));
