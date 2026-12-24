import { isUserRole, validPermissions } from '../../../shared/permissions.ts';
import { RequestError } from '../_shared/request.ts';

const actions = ['get_all', 'update_role', 'update_cities', 'update_tabs', 'delete_user', 'terminate_sessions', 'cancel_deletion',
  'list_signups', 'delete_signup'] as const;
/** Actions that are not about one account. */
const WITHOUT_TARGET: readonly string[] = ['get_all', 'list_signups', 'delete_signup'];
type Action = typeof actions[number];
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export function userManagementRequest(body: Record<string, unknown>, actorId: string) {
  if (!actions.includes(body.action as Action)) throw new RequestError('Invalid action');
  const action = body.action as Action;
  const targetUserId = typeof body.targetUserId === 'string' ? body.targetUserId.toLowerCase() : body.targetUserId;
  if (!WITHOUT_TARGET.includes(action) && (typeof targetUserId !== 'string' || !uuid.test(targetUserId))) throw new RequestError('Invalid target user');
  if (targetUserId === actorId.toLowerCase() && ['update_role', 'update_tabs', 'update_cities', 'delete_user'].includes(action)) {
    throw new RequestError('Cannot change your own administrative access or delete your own account', 403);
  }
  const raw = body.payload ?? {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new RequestError('Invalid payload');
  const payload = raw as Record<string, unknown>;
  if (action === 'update_role' && !isUserRole(payload.role)) throw new RequestError('Invalid role');
  if (action === 'delete_signup' && (typeof payload.id !== 'string' || !uuid.test(payload.id))) throw new RequestError('Invalid entry');
  if (action === 'update_cities') {
    const { cities } = payload;
    if (!Array.isArray(cities) || cities.length > 500 || new Set(cities).size !== cities.length
      || cities.some(city => typeof city !== 'string' || !uuid.test(city))) throw new RequestError('Invalid cities');
  }
  if (action === 'update_tabs') {
    // Unknown permissions and actions without their tab are refused, not stored for later.
    const { tabs } = payload;
    if (!Array.isArray(tabs) || validPermissions(tabs).length !== tabs.length) throw new RequestError('Invalid tabs');
  }
  return { action, targetUserId: targetUserId as string, payload };
}
