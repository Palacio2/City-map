import { HIDDEN_RATINGS } from '../../../shared/siteConfig.ts';

/** A guest has no account. A free account reads everything except realtor-only fields. */
export interface UserAccess { isGuest: boolean; isRealtor: boolean }
/** is_premium closes a field to guests; is_realtor_only opens it only with the paid plan. */
export interface FieldRule { field_code: string; is_premium: boolean; is_realtor_only: boolean; is_active: boolean; ui_group?: string; data_type?: string; ui_component?: string | null }
// security_rating is an abandoned column with old values; the database calculates safety_rating.
const ratingGroups: Record<string, string> = {
  education_rating: 'education', medicine_rating: 'medicine', transport_rating: 'transport',
  safety_rating: 'security', commerce_rating: 'commerce',
  economics_rating: 'economics', sports_rating: 'sports', culture_leisure_rating: 'culture_leisure',
  utilities_quality_rating: 'utilities', social_rating: 'social', street_lighting_rating: 'security',
};
/** Scores of rating_details with the fields they would disclose. The others are shares of residents counted from open data. */
const scoreInputs: Record<string, string[]> = {
  transport: [], kids: [], health: [], shops: [], green: [], leisure: [], quiet: [],
  price: ['average_rent_price', 'average_sale_price_sqm'],
};
const metadata = new Set(['data_updated_at', 'last_updated', 'updated_at']);
export function canReadField(field: FieldRule, access: UserAccess) {
  return field.is_active === true && (!field.is_premium || !access.isGuest)
    && (!field.is_realtor_only || access.isRealtor);
}
export function visibleFields(data: Record<string, unknown>, fields: FieldRule[], access: UserAccess) {
  const rules = new Map(fields.map(field => [field.field_code, field]));
  const visible = Object.fromEntries(Object.entries(data).filter(([key]) => {
    const field = rules.get(key);
    if (field) return canReadField(field, access);
    if (Object.hasOwn(ratingGroups, key)) {
      if (HIDDEN_RATINGS.includes(ratingGroups[key])) return false;
      // Derived data may not disclose a category with restricted inputs.
      const inputs = fields.filter(rule => rule.ui_group === ratingGroups[key]);
      return inputs.length > 0 && inputs.every(rule => canReadField(rule, access));
    }
    return metadata.has(key);
  }));
  const details = data.rating_details;
  if (details && typeof details === 'object') {
    visible.rating_details = Object.fromEntries(Object.entries(details)
      .filter(([key]) => Object.hasOwn(scoreInputs, key)
        && scoreInputs[key].every(code => { const field = rules.get(code); return field !== undefined && canReadField(field, access); })));
  }
  return visible;
}
/** Leaves in place only what the person may read, nested scores included. */
export function stripRestrictedFields(data: Record<string, unknown> | null, fields: FieldRule[], access: UserAccess) {
  if (!data || typeof data !== 'object') return;
  const allowed = visibleFields(data, fields, access);
  for (const key of Object.keys(data)) {
    if (Object.hasOwn(allowed, key)) data[key] = allowed[key];
    else delete data[key];
  }
}
export function visiblePois(input: unknown, fields: FieldRule[], access: UserAccess) {
  let parsed = input;
  if (typeof parsed === 'string') { try { parsed = JSON.parse(parsed); } catch { return []; } }
  if (!Array.isArray(parsed)) return [];
  const rules = new Map(fields.map(field => [field.field_code, field]));
  return parsed.filter(poi => {
    const type = Array.isArray(poi) ? poi[2] : poi?.type;
    if (typeof type !== 'string') return false;
    if (Array.isArray(poi) && (!Number.isFinite(poi[0]) || !Number.isFinite(poi[1]) || Math.abs(poi[0]) > 90 || Math.abs(poi[1]) > 180)) return false;
    const matches = [rules.get(type), rules.get(type + '_count')].filter((r): r is FieldRule => !!r);
    return matches.length > 0 && matches.every(rule => canReadField(rule, access));
  });
}
