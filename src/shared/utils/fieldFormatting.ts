import type { TFunction } from 'i18next';
import { getCrimeLevelText, formatAirQuality, formatTranslatedText } from './formatters';
import type { CurrencyInfo } from './formatters';

const FIELD_UNITS: Record<string, 'sqm' | 'm' | 'km' | 'percent'> = {
  avgParkSize: 'sqm',
  propertyPricePerSqm: 'sqm',
  costPerSqm: 'sqm',
  average_park_size_sqm: 'sqm',
  average_sale_price_sqm: 'sqm',
  utilities_cost_per_sqm: 'sqm',
  district_area_sqm: 'sqm',
  residential_area_sqm: 'sqm',
  transportAvgDistance: 'm',
  transport_average_distance_m: 'm',
  bikeLanes: 'km',
  bike_lanes_km: 'km',
  greenSpaces: 'percent',
  unemploymentRate: 'percent',
  green_spaces_percent: 'percent',
  unemployment_rate: 'percent',
};

const AREA_FIELDS = new Set(['district_area_sqm', 'residential_area_sqm']);
const SQM_IN_SQKM = 1_000_000;

export interface FieldFormatters {
  readonly t: TFunction<'db'>;
  readonly formatNumber: (value: unknown) => string;
  readonly formatPrice: (value: unknown, info?: CurrencyInfo) => string;
  readonly currency: CurrencyInfo;
}

/** Plain-text value of a district field, shared by the stats cards and the PDF report. */
export const formatFieldValue = (
  value: unknown,
  type: string,
  fieldKey: string,
  { t, formatNumber, formatPrice, currency }: FieldFormatters
): string => {
  if (fieldKey === 'airQuality' || fieldKey === 'air_quality') return formatAirQuality(value, t);

  switch (type) {
    case 'price':
      return formatPrice(value, currency);
    case 'boolean':
      // Counters are configured as boolean fields so that the filter is a switch.
      if (typeof value === 'number') return formatNumber(value);
      return value ? t('district.enums.yes') : t('district.enums.no');
    case 'crimeLevel':
      return t(getCrimeLevelText(Number(value)));
    case 'number':
    case 'numeric': {
      // The area of a district in square metres is a number nobody can picture.
      if (AREA_FIELDS.has(fieldKey) && Number(value) >= SQM_IN_SQKM) return `${formatNumber(Math.round(Number(value) / SQM_IN_SQKM * 10) / 10)} ${t('common.units.km')}²`;
      const text = formatNumber(AREA_FIELDS.has(fieldKey) ? Math.round(Number(value)) : value);
      const unit = FIELD_UNITS[fieldKey];
      if (!unit) return text;
      return `${text} ${unit === 'percent' ? '%' : t(`common.units.${unit}`)}`;
    }
    case 'text':
      return formatTranslatedText(value, t);
    default:
      return String(value);
  }
};
