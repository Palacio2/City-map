import { SAFETY_RATING_ENABLED } from '../../../shared/siteConfig.ts';
import { visibleFields, type FieldRule, type UserAccess } from '../_shared/fieldAccess.ts';

const filters = [
  ['max_rent', 'average_rent_price', 'lte'],
  ['max_sale_sqm', 'average_sale_price_sqm', 'lte'],
  ['min_safety', 'safety_rating', 'gte'],
  ['min_transport', 'transport_rating', 'gte'],
  ['needs_metro', 'metro_stations_count', 'gt'],
  ['needs_parks', 'parks_count', 'gt'],
] as const;

/** The model gets the exact names, so it can match a city written in any language, case or form. */
export const analyzeDistrictsTool = (cities: string[]) => ({
  name: 'analyze_districts',
  description: 'Пошук та аналіз районів у базі даних Kvartal. Для загального питання про місто передай лише city.',
  parameters: {
    type: 'OBJECT',
    properties: {
      city: { type: 'STRING', description: 'Місто: точна назва зі списку, навіть якщо користувач написав її іншою мовою чи з помилкою', ...(cities.length && { enum: cities }) },
      max_rent: { type: 'NUMBER', description: 'Максимальна ціна оренди' },
      max_sale_sqm: { type: 'NUMBER', description: 'Максимальна ціна за м2 при купівлі' },
      ...(SAFETY_RATING_ENABLED && { min_safety: { type: 'NUMBER', description: 'Мінімальний рейтинг безпеки (0-10)' } }),
      min_transport: { type: 'NUMBER', description: 'Мінімальний рейтинг транспорту (0-10)' },
      needs_metro: { type: 'BOOLEAN', description: 'Чи потрібне метро' },
      needs_parks: { type: 'BOOLEAN', description: 'Чи потрібні парки' },
      limit: { type: 'NUMBER', description: 'Кількість результатів (за замовчуванням 5)' },
    },
    required: ['city'],
  },
});

const plainName = (name: string) => name.trim().toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '');

/** The name as it is in the database; "krakow" is Kraków. Undefined: there is no such city. */
export const findCity = (city: string, cities: string[]) => cities.find(name => plainName(name) === plainName(city));

// Model-generated arguments are untrusted. Hidden fields must not be usable as
// predicates either: repeated yes/no searches can reconstruct their values.
export function districtToolFilters(args: Record<string, unknown>, fields: FieldRule[], access: UserAccess) {
  if (typeof args.city !== 'string' || !args.city.trim() || args.city.length > 150) throw new Error('Invalid city');
  const result: { column: string; operator: 'lte' | 'gte' | 'gt'; value: number }[] = [];
  for (const [arg, column, operator] of filters) {
    const value = args[arg];
    if (value === undefined || value === false) continue;
    // Ratings have no rule of their own: they are readable when every field of their group is.
    if (!Object.hasOwn(visibleFields({ [column]: 0 }, fields, access), column)) throw new Error(`No data for ${arg}, repeat the search without it`);
    if (operator === 'gt' ? value !== true : typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new Error('Invalid district filter');
    }
    result.push({ column, operator, value: operator === 'gt' ? 0 : value as number });
  }
  const limit = args.limit ?? 5;
  if (typeof limit !== 'number' || !Number.isInteger(limit) || limit < 1 || limit > 20) throw new Error('Invalid result limit');
  return { city: args.city.trim(), limit, filters: result };
}

type Metrics = Record<string, unknown>;

export function districtToolData(rows: { name: string; cities?: unknown; district_filter_data: Metrics | Metrics[] | null }[], fields: FieldRule[], access: UserAccess) {
  return rows.map(row => {
    const raw = Array.isArray(row.district_filter_data) ? row.district_filter_data[0] : row.district_filter_data;
    return { name: row.name, cities: row.cities, district_filter_data: visibleFields(raw ?? {}, fields, access) };
  });
}

type ToolDistrict = ReturnType<typeof districtToolData>[number];

/** The same request always gives the same districts: cheapest or highest rated first, then by name. */
export function rankDistricts(districts: ToolDistrict[], filters: { column: string; operator: string }[]) {
  const main = filters.find(filter => filter.operator !== 'gt');
  const value = ({ district_filter_data: data }: ToolDistrict) => {
    if (main) return Number(data[main.column]) || 0;
    const ratings = Object.entries(data).filter(([key, rating]) => key.endsWith('_rating') && Number(rating) > 0).map(([, rating]) => Number(rating));
    return ratings.length ? ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length : 0;
  };
  const direction = main?.operator === 'lte' ? 1 : -1;
  return {
    sortedBy: main ? `${main.column} (${direction === 1 ? 'ascending' : 'descending'})` : 'average of the ratings (descending)',
    districts: [...districts].sort((a, b) => (value(a) - value(b)) * direction || String(a.name).localeCompare(String(b.name))),
  };
}
