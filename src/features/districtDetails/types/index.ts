import type { ReactNode } from 'react';
import type { TransformedDistrict, TransformedFilterData } from '@/shared/types/district.types';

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
  /** The scores are shown above, so the cards keep only their figures. */
  readonly hasScores?: boolean;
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
}
