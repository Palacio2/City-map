import { RequestError } from '../_shared/request.ts';
import type { AdminAccess } from '../_shared/admin.ts';
import { nullable } from '../_shared/dbTypes.ts';
import { canManageAccount, isUserRole } from '../../../shared/permissions.ts';
import { GIFT_PLANS } from '../../../shared/planRules.ts';

export class GiftError extends RequestError {}

export async function manageGift(
  action: 'grant_subscription' | 'revoke_gift',
  payload: Record<string, unknown>,
  access: AdminAccess,
) {
  const { supabaseAdmin: db, user, role } = access;
  const requestId = payload.requestId;
  if (typeof requestId !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(requestId)) {
    throw new GiftError('Invalid gift request identity');
  }
  const ids = [payload.targetUserId, payload.userId, payload.user_id].filter(value => value !== undefined);
  const target = ids[0];
  if (typeof target !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(target)
    || ids.some(value => value !== target)) throw new GiftError('Invalid user');
  const plan = GIFT_PLANS.find(item => item === (payload.planName ?? payload.plan_name));
  const days = payload.days;
  if (action === 'grant_subscription' && (
    !plan || typeof days !== 'number'
    || !Number.isInteger(days) || days < 1 || days > 365
    || (payload.planName !== undefined && payload.plan_name !== undefined && payload.planName !== payload.plan_name)
  )) throw new GiftError('Invalid gift plan or duration');

  const { data: profile, error: profileError } = await db.from('admin_profiles')
    .select('role').eq('user_id', target).maybeSingle();
  if (profileError) throw new GiftError('Unable to verify target permissions', 503);
  const targetRole = profile?.role ?? 'user';
  if (!isUserRole(targetRole) || !canManageAccount(role, targetRole)) throw new GiftError('Forbidden', 403);

  const { data, error } = await db.rpc('manage_manual_gift', {
    p_request_id: requestId.toLowerCase(),
    p_actor: user.id, p_target: target.toLowerCase(), p_action: action,
    p_plan: nullable(action === 'grant_subscription' ? plan ?? null : null),
    p_days: (action === 'grant_subscription' ? days : null) as number,
  });
  if (error) {
    if (error.code === 'CM409') throw new GiftError('Gift request identity conflict', 409);
    if (error.code === '42501') throw new GiftError('Forbidden', 403);
    if (error.code === '22023') throw new GiftError('Invalid gift request');
    throw new GiftError('Unable to apply gift transaction', 503);
  }
  const result = data as { success?: unknown; source?: unknown } | null;
  if (result?.success !== true || result.source !== 'gift') throw new GiftError('Invalid gift transaction response', 503);
  return { success: true, source: 'gift' };
}
