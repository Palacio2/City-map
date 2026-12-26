import type { Filters } from '@/features/filters/types';
import type { TransformedDistrict } from '@/shared/types/district.types';

type DistrictClickHandler = (district: TransformedDistrict, categoryKey?: string | null) => void;

export interface DistrictCardProps {
  readonly district: TransformedDistrict;
  readonly isPriority?: boolean;
  /** Place in the list: cards appear one after another. */
  readonly order?: number;
  readonly onClick: DistrictClickHandler;
  /** Shows the button that takes the district out of a personal list. */
  readonly onRemove?: (id: string | number) => void;
}

export interface DistrictsMapProps {
  readonly districts: TransformedDistrict[];
  readonly onDistrictClick: DistrictClickHandler;
  readonly totalCount?: number;
  readonly originalTotal?: number;
  readonly selectedFilters?: Filters;
  readonly page: number;
  readonly onPageChange: (page: number) => void;
  readonly onClearFilters: () => void;
}
