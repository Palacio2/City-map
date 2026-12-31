import type { DistrictCategory } from '@/shared/config/districtFields';

export type FilterValue = string | number | boolean | null | undefined;

/** Selected values grouped by category key, then by field key. */
export type Filters = Record<string, Record<string, FilterValue>>;

export type FilterChangeHandler = (categoryKey: string, data: Record<string, FilterValue>) => void;

interface FilterFieldDef {
  name: string;
  /** The name the server compares by. */
  dbKey?: string;
  type: string;
  disabled?: boolean;
  /** Why the filter is closed: the visitor has no account, or the field needs the realtor plan. */
  locked?: 'account' | 'plan';
}

export interface FilterInputProps {
  readonly filter: FilterFieldDef;
  readonly value: FilterValue;
  readonly labelId: string;
  readonly onChange: (value: FilterValue) => void;
}

export interface FilterSectionProps {
  readonly categoryConfig: DistrictCategory;
  readonly filters?: FilterFieldDef[];
  readonly values?: Record<string, FilterValue>;
  readonly onChange?: FilterChangeHandler;
}

export interface GenericCategoryFilterProps {
  readonly categoryConfig: DistrictCategory;
  readonly values: Record<string, FilterValue>;
  readonly onChange: FilterChangeHandler;
  readonly isGuest: boolean;
  readonly isRealtor: boolean;
}

export interface FiltersPanelProps {
  readonly onFiltersChange: (filters: Filters) => void;
  readonly selectedFilters: Filters;
  readonly allowedCategories?: string[] | null;
  /** How many districts match; undefined while it is unknown. */
  readonly resultCount?: number;
}
