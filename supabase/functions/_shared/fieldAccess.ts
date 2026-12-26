import { HIDDEN_RATINGS } from '../../../shared/siteConfig.ts';

export interface UserAccess { isFree: boolean; isPremium: boolean; isRealtor: boolean }
export interface FieldRule { field_code: string; is_premium: boolean; is_realtor_only: boolean; is_active: boolean; ui_group?: string; data_type?: string; ui_component?: string | null }
// security_rating is an abandoned column with old values; the database calculates safety_rating.
const ratingGroups: Record<string, string> = {
  education_rating: 'education', medicine_rating: 'medicine', transport_rating: 'transport',
  safety_rating: 'security', commerce_rating: 'commerce',
  economics_rating: 'economics', sports_rating: 'sports', culture_leisure_rating: 'culture_leisure',
  utilities_quality_rating: 'utilities', social_rating: 'social', street_lighting_rating: 'security',
};
/** Scores of rating_details that are made of the same figures as an old rating. The others use only open data. */
const scoreRatings: Record<string, string> = {
  transport: 'transport_rating', kids: 'education_rating', health: 'medicine_rating', shops: 'commerce_rating',
  leisure: 'sports_rating', price: 'economics_rating',
};
const openScores = new Set(['green', 'quiet']);
const metadata = new Set(['data_updated_at', 'last_updated', 'updated_at']);
export function canReadField(field: FieldRule, access: UserAccess) {
  return field.is_active === true && (!field.is_premium || access.isPremium)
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
      .filter(([key]) => openScores.has(key) || (Object.hasOwn(scoreRatings, key) && Object.hasOwn(visibleFields({ [scoreRatings[key]]: 0 }, fields, access), scoreRatings[key]))));
  }
  return visible;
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
