import { CRIME_RISKS, GUEST_LIMITS, getCrimeRisk, isFilterActive, isUpperLimitFilter } from '../../../shared/planRules.ts';
import { canReadField, type FieldRule, type UserAccess } from './fieldAccess.ts';
import { RequestError } from './request.ts';
export function prepareDistrictFilters(input: unknown, fields: FieldRule[], access: UserAccess) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new RequestError('Invalid search filters');
  const active = Object.entries(input).filter(([,v]) => isFilterActive(v));
  if (access.isGuest && active.length > GUEST_LIMITS.filters) throw new RequestError(`Without an account you can use ${GUEST_LIMITS.filters} active filters`, 403);
  return active.map(([key,value]) => {
    const field = fields.find(item => item.field_code === key);
    const openToGuests = GUEST_LIMITS.categories.some(category => category === field?.ui_group);
    if (!field || !canReadField(field, access) || (access.isGuest && !openToGuests)) throw new RequestError('Filter unavailable',403);
    if (!['string','number','boolean'].includes(typeof value) || (typeof value === 'number' && !Number.isFinite(value))) throw new RequestError('Invalid filter value');
    const numeric = field.ui_component === 'input_number' && !key.endsWith('_count') && key !== 'crime_level';
    if (numeric && value !== true && (String(value).trim() === '' || !Number.isFinite(Number(value)))) throw new RequestError('Invalid numeric filter');
    if (key === 'crime_level' && !CRIME_RISKS.some(risk => risk === value)) throw new RequestError('Invalid crime filter');
    return { key,value,numeric,max: isUpperLimitFilter(key) };
  });
}
export function matchesDistrictFilters(data: Record<string,unknown> | null, filters: ReturnType<typeof prepareDistrictFilters>) {
  return filters.every(({key,value,numeric,max}) => {
    const raw=data?.[key];
    if (raw == null || raw === '') return false;
    if (value === true) return raw === true || (Number.isFinite(Number(raw)) && Number(raw)>0);
    if (key === 'crime_level') {
      const score=Number(raw);
      return Number.isFinite(score) && getCrimeRisk(score) === value;
    }
    if (numeric || key.includes('distance')) {
      const number=Number(raw), threshold=Number(value);
      return Number.isFinite(number) && Number.isFinite(threshold) && (max ? number>0 && number<=threshold : number>=threshold);
    }
    return String(raw).toLowerCase() === String(value).toLowerCase();
  });
}
