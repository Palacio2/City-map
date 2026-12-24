import { isFilterActive } from '@shared/planRules';
import type { Filters } from '../types';

export const countActiveFilters = (filters: Filters): number =>
  Object.values(filters).reduce((count, section) => count + Object.values(section).filter(isFilterActive).length, 0);
