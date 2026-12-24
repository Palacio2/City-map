import { AccessError, requireAction, requireSuperAdmin } from '../../../shared/authorization.js';
import { canManageAccount, isUserRole } from '../../../shared/permissions.ts';
import { ACTIVE_STATUSES } from '../../../shared/planRules.ts';
import { rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { collectPages } from '../_shared/pagination.ts';
import { RequestError } from '../_shared/request.ts';
import { subscriptionState } from '../_shared/subscriptionState.ts';
import { reconcileDeletionBilling } from './billing.ts';
import { removeAccountFiles } from './files.ts';
import { userManagementRequest } from './validation.ts';

async function requireManageableTarget({ supabaseAdmin, role }: AdminAccess, targetUserId: string) {
  const { data, error } = await supabaseAdmin.from('admin_profiles').select('role').eq('user_id', targetUserId).maybeSingle();
  if (error) throw new RequestError('Unable to verify target permissions', 503);
  const targetRole = data?.role || 'user';
  if (!isUserRole(targetRole)) throw new AccessError('Invalid target permissions');
  if (!canManageAccount(role, targetRole)) throw new AccessError('Тільки Super Admin може керувати іншими адміністраторами');
}

async function listUsers({ supabaseAdmin }: AdminAccess) {
  const readRows = (table: string, columns: string, order: string, active = false) => collectPages<any>(async (offset, size) => {
    let query = supabaseAdmin.from(table).select(columns).order(order).range(offset, offset + size - 1);
    if (active) query = query.in('status', ACTIVE_STATUSES);
    const { data, error } = await query;
    if (error || !data) throw new RequestError('Unable to load users', 503);
    return data;
  });
  const [users, stats, subscriptions, activity, profiles, deletions] = await Promise.all([
    collectPages<any>(async (offset, size) => {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: offset / size + 1, perPage: size });
      if (error) throw error;
      return data.users;
    }),
    readRows('user_stats', 'user_id, total_time_seconds, last_active, is_terms_accepted', 'user_id'),
    readRows('user_subscriptions', 'id, user_id, plan_name, status, payment_id, starts_at, ends_at, cancel_at', 'id', true),
    readRows('user_activity_logs', 'user_id, searches_count', 'id'),
    readRows('admin_profiles', 'user_id, role, assigned_cities, allowed_tabs', 'user_id'),
    readRows('billing_account_deletions', 'user_id', 'user_id'),
  ]);

  const byUser = (items: any[]) => new Map(items.map(item => [item.user_id, item]));
  const statsByUser = byUser(stats), profileByUser = byUser(profiles);
  const subscriptionsByUser = Map.groupBy(subscriptions, item => item.user_id);
  const deleting = new Set(deletions.map(item => item.user_id));
  const searches = new Map<string, number>();
  for (const log of activity) searches.set(log.user_id, (searches.get(log.user_id) ?? 0) + (log.searches_count || 0));

  return users.map(user => {
    const userStats = statsByUser.get(user.id), profile = profileByUser.get(user.id);
    const cities = profile?.assigned_cities || [];
    const owned = subscriptionsByUser.get(user.id) ?? [];
    const gift = owned.find(item => item.payment_id?.startsWith('GIFT_') && Date.parse(item.ends_at ?? '') > Date.now());
    return {
      id: user.id,
      email: user.email,
      role: profile?.role || 'user',
      cities,
      assigned_cities: cities,
      allowed_tabs: profile?.allowed_tabs || [],
      plan: subscriptionState(owned).plan,
      gift: gift ? { plan: gift.plan_name, ends_at: gift.ends_at } : null,
      deletion_pending: deleting.has(user.id),
      rodo_accepted: userStats?.is_terms_accepted || false,
      last_active: userStats?.last_active || user.last_sign_in_at,
      created_at: user.created_at,
      searches_count: searches.get(user.id) ?? 0,
    };
  }).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

const listSignups = ({ supabaseAdmin }: AdminAccess) => collectPages<any>(async (offset, size) => {
  const { data, error } = await supabaseAdmin.from('early_access_signups').select('id, email, plan, note, language, created_at')
    .order('created_at', { ascending: false }).order('id').range(offset, offset + size - 1);
  if (error || !data) throw new RequestError('Unable to load sign-ups', 503);
  return data;
});

async function deleteUser({ supabaseAdmin, user }: AdminAccess, targetUserId: string) {
  // Retain reconciliation links even for locally terminal subscriptions.
  // The database trigger repeats this guard atomically with Auth deletion.
  const { data: checkout, error: checkoutError } = await supabaseAdmin.from('billing_checkout_state')
    .select('user_id').eq('user_id', targetUserId).maybeSingle();
  if (checkoutError) throw new RequestError('Unable to verify billing before deletion', 503);
  const { data: billing, error: billingError } = await supabaseAdmin.from('user_subscriptions')
    .select('payment_id').eq('user_id', targetUserId).like('payment_id', 'SUB\\_%').limit(1);
  if (billingError || !billing) throw new RequestError('Unable to verify billing before deletion', 503);
  if (checkout || billing.length) await reconcileDeletionBilling(supabaseAdmin, user.id, targetUserId);
  const { data: alreadyDeleted, error: prepareError } = await supabaseAdmin.rpc('prepare_admin_user_deletion', { p_actor: user.id, p_target: targetUserId });
  if (prepareError || typeof alreadyDeleted !== 'boolean') throw new RequestError('Unable to record account deletion request', 503);
  if (alreadyDeleted) return;
  try {
    await removeAccountFiles(supabaseAdmin, targetUserId);
    await rows(supabaseAdmin.rpc('forget_account_data', { p_target: targetUserId }));
  } catch { throw new RequestError('Personal data not removed; retry account deletion', 503); }
  const { error } = await supabaseAdmin.auth.admin.deleteUser(targetUserId);
  if (error) throw new RequestError('Account deletion not confirmed; retry to reconcile its status', 503);
}

serveAdmin(async ({ access, body }) => {
  const { user, supabaseAdmin } = access;
  const { action, targetUserId, payload } = userManagementRequest(body, user.id);
  if (action === 'get_all') {
    requireAction(access, 'users');
    return { users: await listUsers(access) };
  }

  if (action === 'list_signups') {
    requireAction(access, 'users');
    return { signups: await listSignups(access) };
  }
  if (action === 'delete_signup') {
    requireAction(access, 'users.delete');
    await rows(supabaseAdmin.from('early_access_signups').delete().eq('id', payload.id));
    return { success: true };
  }

  await requireManageableTarget(access, targetUserId);
  const confirm = async (query: PromiseLike<{ data: unknown; error: unknown }>, failure: string) => {
    try { await rows(query); } catch { throw new RequestError(failure, 503); }
  };
  const updateProfile = (values: Record<string, unknown>) =>
    supabaseAdmin.from('admin_profiles').upsert({ user_id: targetUserId, ...values }, { onConflict: 'user_id' });

  switch (action) {
    case 'update_role':
      requireSuperAdmin(access);
      await confirm(supabaseAdmin.rpc('set_admin_role', { p_actor: user.id, p_target: targetUserId, p_role: payload.role }), 'Unable to update role');
      break;
    case 'update_cities':
      requireSuperAdmin(access);
      await confirm(updateProfile({ assigned_cities: payload.cities }), 'Unable to assign cities');
      break;
    case 'update_tabs':
      requireSuperAdmin(access);
      await confirm(updateProfile({ allowed_tabs: payload.tabs }), 'Unable to assign permissions');
      break;
    case 'delete_user':
      requireAction(access, 'users.delete');
      await deleteUser(access, targetUserId);
      break;
    case 'cancel_deletion':
      requireAction(access, 'users.delete');
      await confirm(supabaseAdmin.rpc('abandon_billing_account_deletion', { p_actor: user.id, p_target: targetUserId }), 'Unable to cancel account deletion');
      break;
    case 'terminate_sessions':
      requireAction(access, 'users.terminate');
      await confirm(supabaseAdmin.rpc('admin_terminate_user_sessions', { p_actor: user.id, p_target: targetUserId }), 'Unable to terminate sessions');
  }
  return { success: true };
}, { unavailable: 'User management failed' });
