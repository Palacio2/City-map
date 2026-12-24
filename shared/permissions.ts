/**
 * The only list of administrator roles and permissions. The site, the Edge Functions and the parser
 * server import it. To add a permission: add its id here, check it with `can`/`requireAction` on the
 * server and `canDo` in the panel, and add its label (`admin_roles.actions.<id with "_">`).
 * SQL functions repeat some ids; supabase/tests/permissions.test.mjs fails when they differ from this list.
 *
 * Only a super admin changes roles, permissions and assigned cities, so these have no permission here.
 */
export const ADMIN_ROLES = ['admin', 'super_admin'] as const;
/** Also the CHECK of admin_profiles.role. */
export const USER_ROLES = ['user', ...ADMIN_ROLES] as const;
export type UserRole = typeof USER_ROLES[number];

export const PERMISSION_SECTIONS = [
  { id: 'analytics', tabs: [
    { id: 'dashboard', actions: [] },
    { id: 'map', actions: [] },
  ] },
  { id: 'data_content', tabs: [
    { id: 'parser', actions: ['parser.scan_osm', 'parser.create_districts', 'parser.run_offline', 'parser.import_geojson', 'parser.delete_districts'] },
    { id: 'manual', actions: ['manual.create.country', 'manual.create.city', 'manual.create.district', 'manual.save', 'manual.gis', 'manual.delete'] },
    { id: 'scraper', actions: ['scraper.add_rule', 'scraper.edit_rule', 'scraper.delete_rule'] },
  ] },
  { id: 'users', tabs: [
    { id: 'users', actions: ['users.gift_sub', 'users.promo_codes', 'users.terminate', 'users.delete'] },
    { id: 'comments', actions: ['comments.hide', 'comments.delete'] },
    { id: 'feedback', actions: ['feedback.change_status', 'feedback.delete'] },
  ] },
  { id: 'system', tabs: [
    { id: 'ai', actions: ['ai.toggle'] },
    { id: 'fields', actions: ['fields.add', 'fields.edit', 'fields.delete'] },
    { id: 'translations', actions: ['translations.add', 'translations.edit', 'translations.delete', 'translations.audit'] },
    { id: 'notifications', actions: ['notifications.send'] },
    { id: 'audit', actions: [] },
  ] },
] as const;

type PermissionTab = typeof PERMISSION_SECTIONS[number]['tabs'][number];
export type AdminTab = PermissionTab['id'];
export type Permission = AdminTab | PermissionTab['actions'][number];

export const DEFAULT_TAB: AdminTab = 'dashboard';
export const ALL_PERMISSIONS: readonly Permission[] = PERMISSION_SECTIONS
  .flatMap(section => section.tabs.flatMap((tab): Permission[] => [tab.id, ...tab.actions]));

const ADMIN_TABS: readonly string[] = PERMISSION_SECTIONS.flatMap(section => section.tabs.map(tab => tab.id));
export const isAdminTab = (value: unknown): value is AdminTab => ADMIN_TABS.includes(value as string);

const tabOf = (permission: string) => permission.split('.', 1)[0];

export const isUserRole = (role: unknown): role is UserRole => USER_ROLES.includes(role as UserRole);
export const isAdminRole = (role: unknown): role is typeof ADMIN_ROLES[number] => role === 'admin' || role === 'super_admin';
export const isSuperAdminRole = (role: unknown): role is 'super_admin' => role === 'super_admin';

/** Known permissions only, and an action only together with its tab. */
export function validPermissions(value: unknown): Permission[] {
  const selected: unknown[] = Array.isArray(value) ? value : [];
  return ALL_PERMISSIONS.filter(id => selected.includes(id) && selected.includes(tabOf(id)));
}

/** The one permission check: a super admin may do everything, an admin needs any of the listed permissions. */
export function can(role: unknown, allowed: unknown, ...permissions: Permission[]): boolean {
  if (isSuperAdminRole(role)) return true;
  if (!isAdminRole(role)) return false;
  const granted = validPermissions(allowed);
  return permissions.some(permission => granted.includes(permission));
}

/** Administrators are managed by a super admin only; ordinary accounts by any admin with the needed permission. */
export const canManageAccount = (actorRole: unknown, targetRole: unknown) =>
  isSuperAdminRole(actorRole) || (isAdminRole(actorRole) && targetRole === 'user');
