import type { DistrictFieldType } from '@/shared/config/districtFields';

export type FieldValue = string | number | boolean | null;

export interface GeneralStats {
  propertyPrice: number | null;
  populationDensity: number | null;
  greenSpaces: number | null;
  population: number | null;
  averageSalary: number | null;
  unemploymentRate: number | null;
  average_rent_price: number | null;
}

export interface TransformedFieldData {
  key: string;
  value: FieldValue;
  type: DistrictFieldType;
}

export interface TransformedCategory {
  key: string;
  rating: number;
  icon: string;
  fields: Record<string, TransformedFieldData>;
}

export type TransformedFilterData = {
  general: GeneralStats;
} & Record<string, TransformedCategory | GeneralStats>;

export const SCORE_KEYS = ['transport', 'kids', 'health', 'shops', 'green', 'leisure', 'quiet', 'price'] as const;
type ScoreKey = typeof SCORE_KEYS[number];

/** A score by what residents reach on foot. null: there is not enough data. */
export interface DistrictScore {
  key: ScoreKey;
  score: number | null;
  place: number | null;
  of: number | null;
  facts: Record<string, number>;
  /** Whose data has to be named next to the score. */
  source?: string;
}

export interface PhotoCredit {
  author: string;
  license: string | null;
  licenseUrl: string | null;
  sourceUrl: string | null;
}

export interface DistrictData {
  id?: string | number;
  name?: string;
  city?: string;
  country?: string;
  photo_url?: string;
  photo_credit?: PhotoCredit | null;
  updated_at?: string | null;
  /** false: collected automatically and not checked by a person yet. */
  verified?: boolean;
  /** The residents are calculated, not published by the city. */
  populationEstimated?: boolean;
  filterData?: Record<string, unknown> | Record<string, unknown>[];
  district_data?: Record<string, unknown> | Record<string, unknown>[];
  population?: number;
  average_salary?: number;
  [key: string]: unknown;
}

export interface TransformedDistrict extends DistrictData {
  filterData: TransformedFilterData;
  /** Empty where only the old ratings exist. */
  scores?: DistrictScore[];
  updated_at: string | null;
}
