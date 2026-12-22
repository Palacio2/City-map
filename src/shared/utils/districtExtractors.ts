import { z } from 'zod';

const RawDistrictDataSchema = z.object({
  district_filter_data: z.union([
    z.array(z.record(z.string(), z.unknown())),
    z.record(z.string(), z.unknown())
  ]).optional().nullable(),
  district_data: z.union([
    z.array(z.record(z.string(), z.unknown())),
    z.record(z.string(), z.unknown())
  ]).optional().nullable(),
  filterData: z.record(z.string(), z.object({
    fields: z.record(z.string(), z.object({ value: z.unknown() }).passthrough()).optional().nullable(),
    rating: z.unknown().optional().nullable(),
    qualityRating: z.unknown().optional().nullable()
  }).passthrough()).optional().nullable(),
}).passthrough();

const ALT_KEYS: Record<string, string[]> = {
  average_sale_price_sqm: ['average_property_price', 'propertyPrice', 'average_sale_price'],
  average_rent_price: ['rentPrice', 'average_rent'],
  population: ['pop'],
};

const pickStatsRecord = (obj: z.infer<typeof RawDistrictDataSchema>): Record<string, unknown> => {
  if (Array.isArray(obj.district_filter_data)) return obj.district_filter_data[0] || {};
  if (obj.district_filter_data) return obj.district_filter_data;
  if (Array.isArray(obj.district_data)) return obj.district_data[0] || {};
  if (obj.district_data) return obj.district_data;
  return obj;
};

export const extractBaseVal = (d: unknown, key: string): number | null => {
  if (!d) return null;
  const parsed = RawDistrictDataSchema.safeParse(d);
  if (!parsed.success) return null;
  const obj = parsed.data;

  const raw = pickStatsRecord(obj);

  if (raw[key] !== undefined && raw[key] !== null) return Number(raw[key]);
  for (const alt of (ALT_KEYS[key] || [])) {
    if (raw[alt] !== undefined && raw[alt] !== null) return Number(raw[alt]);
  }

  if (obj.filterData) {
    const filterDataObj = obj.filterData;
    for (const catKey of Object.keys(filterDataObj)) {
      const fields = filterDataObj[catKey]?.fields;
      if (fields) {
        if (fields[key]?.value !== undefined && fields[key]?.value !== null) return Number(fields[key].value);
        for (const alt of (ALT_KEYS[key] || [])) {
          if (fields[alt]?.value !== undefined && fields[alt]?.value !== null) return Number(fields[alt].value);
        }
      }
    }
  }
  return null;
};

export const extractRating = (d: unknown, catKey: string): number | null => {
  if (!d) return null;
  const parsed = RawDistrictDataSchema.safeParse(d);
  if (!parsed.success) return null;
  const obj = parsed.data;

  const raw = pickStatsRecord(obj);

  const ratingKeys = [`${catKey}_rating`, `${catKey}Rating`, 'rating', 'qualityRating'];

  for (const rk of ratingKeys) {
    if (raw[rk] !== undefined && raw[rk] !== null && Number(raw[rk]) > 0) return Number(raw[rk]);
  }

  if (obj.filterData) {
    const cat = obj.filterData[catKey];
    if (cat) {
      if (cat.rating !== undefined && cat.rating !== null && Number(cat.rating) > 0) return Number(cat.rating);
      if (cat.qualityRating !== undefined && cat.qualityRating !== null && Number(cat.qualityRating) > 0) return Number(cat.qualityRating);
    }
  }
  return null;
};
