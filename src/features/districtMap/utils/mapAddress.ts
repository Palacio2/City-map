import { GUEST_LIMITS, isFilterActive } from '@shared/planRules';
import { countActiveFilters } from '@/features/filters/utils/filterLogic';
import type { Filters, FilterValue } from '@/features/filters/types';
import type { DynamicDistrictConfig } from '@/shared/config/districtFields';

/** A filter is written as "category.field=value"; the other parameters of the map have no dot. */
const isFilterParam = (name: string) => name.includes('.');

export function readFilters(params: URLSearchParams): Filters {
  const filters: Filters = {};
  for (const [name, text] of params) {
    if (!isFilterParam(name)) continue;
    const dot = name.indexOf('.');
    const value: FilterValue = text === 'true' ? true : text;
    if (isFilterActive(value)) (filters[name.slice(0, dot)] ??= {})[name.slice(dot + 1)] = value;
  }
  return filters;
}

/** Other filters give another list, so its page and the open district go away. */
export function writeFilters(params: URLSearchParams, filters: Filters): URLSearchParams {
  const next = new URLSearchParams([...params].filter(([name]) => !isFilterParam(name) && name !== 'page' && name !== 'district'));
  for (const [category, fields] of Object.entries(filters)) {
    for (const [field, value] of Object.entries(fields)) {
      if (isFilterActive(value)) next.set(`${category}.${field}`, String(value));
    }
  }
  return next;
}

/** A link can come from a person with a wider access: keeps only what the server accepts from this one. */
export function allowedFilters(
  filters: Filters, config: DynamicDistrictConfig | null, { isGuest, isRealtor }: { isGuest: boolean; isRealtor: boolean },
): Filters {
  if (!config) return filters;
  const allowed: Filters = {};
  for (const [category, fields] of Object.entries(filters)) {
    if (isGuest && !GUEST_LIMITS.categories.some(open => open === category)) continue;
    for (const [key, value] of Object.entries(fields)) {
      const field = config[category]?.fields.find(item => item.key === key);
      if (!field || (isGuest && field.isPremiumField) || (field.isRealtorOnly && !isRealtor)) continue;
      if (isGuest && countActiveFilters(allowed) >= GUEST_LIMITS.filters) return allowed;
      (allowed[category] ??= {})[key] = value;
    }
  }
  return allowed;
}

export const readPage = (params: URLSearchParams): number => {
  const page = Number(params.get('page'));
  return Number.isSafeInteger(page) && page > 1 ? page : 1;
};
