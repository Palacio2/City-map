// Request guards shared by the Edge Functions and the parser API. The rules themselves are in permissions.ts.
import { can, isAdminRole, isSuperAdminRole, validPermissions, type Permission } from './permissions.ts';

/** What the guards need to know about a verified admin. */
interface Access {
  readonly role: string;
  readonly allowedTabs: readonly string[];
}
interface CityAccess extends Access {
  readonly assignedCities: readonly string[];
}

export class AccessError extends Error {
  status = 403;
}

// Call ONLY after Auth has verified this exact access token (getUser).
// Decoding alone is not token authentication. user_metadata is never consulted.
export function requireVerifiedMfa(token: string): void {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token');
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.aal === 'aal2') return;
  } catch { /* Missing/malformed assurance claims fail closed. */ }
  throw new AccessError('Multi-factor authentication required');
}

export function normalizeAdminProfile(profile: { role?: unknown; allowed_tabs?: unknown; assigned_cities?: unknown } | null | undefined) {
  if (!isAdminRole(profile?.role)) {
    throw new AccessError('Forbidden: active admin profile required');
  }
  return {
    role: profile.role,
    isSuperAdmin: isSuperAdminRole(profile.role),
    allowedTabs: validPermissions(profile.allowed_tabs),
    assignedCities: Array.isArray(profile.assigned_cities) ? profile.assigned_cities.filter((id): id is string => typeof id === 'string') : [],
  };
}

/** True when the verified admin has any of the permissions. */
export const hasAction = (access: Access, ...permissions: Permission[]): boolean => can(access?.role, access?.allowedTabs, ...permissions);

export function requireAction(access: Access, ...permissions: Permission[]): void {
  if (!hasAction(access, ...permissions)) throw new AccessError(`Forbidden: missing ${permissions.join(' / ')} permission`);
}

export function requireCity(access: CityAccess, cityId: unknown): asserts cityId is string {
  if (!isAdminRole(access?.role)) throw new AccessError('Forbidden: admin required');
  if (typeof cityId !== 'string' || !cityId || (!isSuperAdminRole(access.role) && !access.assignedCities?.includes(cityId))) {
    throw new AccessError('Forbidden: city outside assigned scope');
  }
}

export function requireSuperAdmin(access: Access): void {
  if (!isSuperAdminRole(access?.role)) throw new AccessError('Forbidden: super admin required');
}

type DistrictRow = { readonly district_id?: unknown; readonly id?: unknown };

export async function authorizeDistrictBatch<T extends { readonly id: string; readonly city_id: string }>(
  access: CityAccess, rows: unknown, loadDistricts: (ids: string[]) => Promise<T[]>,
): Promise<T[]> {
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 1000) {
    throw new AccessError('Invalid district batch');
  }
  const ids = rows.map((row: DistrictRow | null) => {
    const id = row?.district_id ?? row?.id;
    if (typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
        || (row?.district_id && row.id && row.district_id !== row.id)) {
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
