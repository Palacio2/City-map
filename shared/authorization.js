// Request guards shared by the Edge Functions and the parser API. The rules themselves are in permissions.ts.
import { can, isAdminRole, isSuperAdminRole, validPermissions } from './permissions.ts';

export class AccessError extends Error {
  status = 403;
}

// Call ONLY after Auth has verified this exact access token (getUser).
// Decoding alone is not token authentication. user_metadata is never consulted.
export function requireVerifiedMfa(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token');
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.aal === 'aal2') return;
  } catch { /* Missing/malformed assurance claims fail closed. */ }
  throw new AccessError('Multi-factor authentication required');
}

export function normalizeAdminProfile(profile) {
  if (!isAdminRole(profile?.role)) {
    throw new AccessError('Forbidden: active admin profile required');
  }
  return {
    role: profile.role,
    isSuperAdmin: isSuperAdminRole(profile.role),
    allowedTabs: validPermissions(profile.allowed_tabs),
    assignedCities: Array.isArray(profile.assigned_cities) ? profile.assigned_cities.filter(x => typeof x === 'string') : [],
  };
}

/**
 * True when the verified admin has any of the permissions.
 * @param {{ role: string, allowedTabs: readonly string[] }} access
 * @param {...import('./permissions.ts').Permission} permissions
 */
export const hasAction = (access, ...permissions) => can(access?.role, access?.allowedTabs, ...permissions);

/**
 * @param {{ role: string, allowedTabs: readonly string[] }} access
 * @param {...import('./permissions.ts').Permission} permissions
 */
export function requireAction(access, ...permissions) {
  if (!hasAction(access, ...permissions)) throw new AccessError(`Forbidden: missing ${permissions.join(' / ')} permission`);
}

export function requireCity(access, cityId) {
  if (!isAdminRole(access?.role)) throw new AccessError('Forbidden: admin required');
  if (typeof cityId !== 'string' || !cityId || (!isSuperAdminRole(access.role) && !access.assignedCities?.includes(cityId))) {
    throw new AccessError('Forbidden: city outside assigned scope');
  }
}

export function requireSuperAdmin(access) {
  if (!isSuperAdminRole(access?.role)) throw new AccessError('Forbidden: super admin required');
}

export async function authorizeDistrictBatch(access, rows, loadDistricts) {
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 1000) {
    throw new AccessError('Invalid district batch');
  }
  const ids = rows.map(row => {
    const id = row?.district_id ?? row?.id;
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
        || (row.district_id && row.id && row.district_id !== row.id)) {
      throw new AccessError('Invalid district identifier');
    }
    return id.toLowerCase();
  });
  const uniqueIds = [...new Set(ids)];
  const districts = await loadDistricts(uniqueIds);
  if (!Array.isArray(districts) || districts.length !== uniqueIds.length
      || uniqueIds.some(id => !districts.some(district => district.id === id))) {
    throw new AccessError('Unknown district in batch');
  }
  for (const district of districts) requireCity(access, district.city_id);
  return districts;
}
