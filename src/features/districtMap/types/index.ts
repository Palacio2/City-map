import type { ReactNode } from 'react';
import type { Filters } from '@/features/filters/types';
import type { TransformedDistrict, TransformedFilterData } from '@/shared/utils/dataTransformers';

type DistrictClickHandler = (district: TransformedDistrict, categoryKey?: string | null) => void;

export interface DistrictCardProps {
  readonly district: TransformedDistrict;
  readonly isPriority?: boolean;
  readonly onClick: DistrictClickHandler;
}

export interface DistrictsMapProps {
  readonly districts: TransformedDistrict[];
  readonly onDistrictClick: DistrictClickHandler;
  readonly totalCount?: number;
  readonly originalTotal?: number;
  readonly selectedFilters?: Filters;
}

export interface DistrictDetailsModalProps {
  readonly district: TransformedDistrict | null;
  readonly selectedCategory: string | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export interface HeaderSectionProps {
  readonly district: TransformedDistrict;
  readonly onClose: () => void;
  readonly isRealtor?: boolean;
  readonly onDownloadPdf: () => void;
  readonly isDownloading?: boolean;
  readonly isFree?: boolean;
  readonly onOpenMap: () => void;
  readonly onOpenComments: () => void;
}

export interface StatsGridProps {
  readonly country?: string;
  readonly filterData?: TransformedFilterData | null;
  readonly selectedCategory?: string | null;
}

export type RatingVariant = 'high' | 'medium' | 'low' | 'default';

export interface StatCardProps {
  readonly title: string;
  readonly icon?: ReactNode;
  readonly ratingValue?: string | number;
  readonly ratingVariant?: RatingVariant;
  readonly children?: ReactNode;
}

export interface DistrictPdfTemplateProps {
  readonly district?: TransformedDistrict | null;
  /** Data URL of the photo, or 'error' when useImageToBase64 could not read it. */
  readonly photoOverride?: string | ArrayBuffer | null;
}
