import type { ReactNode } from 'react';
import type { ExportCustomData } from '@/features/reportBrand/types';
import type { TransformedDistrict, TransformedFilterData } from '@/shared/types/district.types';

export interface DistrictDetailsModalProps {
  readonly district: TransformedDistrict | null;
  readonly selectedCategory: string | null;
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

/** The scores with explanations or the plain figures. */
export type DistrictView = 'scores' | 'figures';

export interface HeaderSectionProps {
  readonly district: TransformedDistrict;
  readonly onClose: () => void;
  readonly isRealtor?: boolean;
  readonly onDownloadPdf: () => void;
  readonly onBrandedPdf: () => void;
  readonly isDownloading?: boolean;
  readonly isGuest?: boolean;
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
  /** Data URL of the photo; without it the address of the photo is used. */
  readonly photoOverride?: string | null;
  /** The realtor's agency instead of the name of the site. */
  readonly brand?: ExportCustomData | null;
  /** The report shows the same as the window it was made from. */
  readonly view?: DistrictView;
}
