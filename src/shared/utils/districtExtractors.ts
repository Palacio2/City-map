type Values = Record<string, unknown>;

const ALT_KEYS: Record<string, string[]> = {
  average_sale_price_sqm: ['average_property_price', 'propertyPrice', 'average_sale_price'],
  average_rent_price: ['rentPrice', 'average_rent'],
  population: ['pop'],
};

const isObject = (value: unknown): value is Values => typeof value === 'object' && value !== null && !Array.isArray(value);
const isKnown = (value: unknown) => value !== undefined && value !== null;

/** The metrics of a district: a joined table row (one or a list), or the district itself. */
const statsOf = (district: Values): Values => {
  const joined = district.district_filter_data || district.district_data;
  if (!joined) return district;
  const row: unknown = Array.isArray(joined) ? joined[0] : joined;
  return isObject(row) ? row : {};
};

export const extractBaseVal = (district: unknown, key: string): number | null => {
  if (!isObject(district)) return null;
  const keys = [key, ...ALT_KEYS[key] ?? []];
  const stats = statsOf(district);
  const direct = keys.find(name => isKnown(stats[name]));
  if (direct) return Number(stats[direct]);

  for (const category of Object.values(isObject(district.filterData) ? district.filterData : {})) {
    const fields = isObject(category) && isObject(category.fields) ? category.fields : {};
    const values = keys.map(name => isObject(fields[name]) ? fields[name].value : null);
    const found = values.find(isKnown);
    if (isKnown(found)) return Number(found);
  }
  return null;
};

export const extractRating = (district: unknown, category: string): number | null => {
  if (!isObject(district)) return null;
  const stats = statsOf(district);
  const nested = isObject(district.filterData) && isObject(district.filterData[category]) ? district.filterData[category] : {};
  const ratings = [stats[`${category}_rating`], stats[`${category}Rating`], stats.rating, stats.qualityRating, nested.rating, nested.qualityRating];
  const found = ratings.find(value => Number(value) > 0);
  return isKnown(found) ? Number(found) : null;
};
