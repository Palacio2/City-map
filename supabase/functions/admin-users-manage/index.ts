import { AccessError } from '../../../shared/authorization.js';
import { rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { collectPages } from '../_shared/pagination.ts';
import { RequestError } from '../_shared/request.ts';
import { subscriptionState } from '../_shared/subscriptionState.ts';
import { reconcileDeletionBilling } from './billing.ts';
import { userManagementRequest } from './validation.ts';

function requirePermission({ role, allowedTabs }: AdminAccess, tab: string | null, message: string) {
  if (role !== 'super_admin' && !(tab && allowedTabs.includes(tab))) throw new AccessError(message);
}

async function requireManageableTarget({ supabaseAdmin, role }: AdminAccess, targetUserId: string) {
  const { data, error } = await supabaseAdmin.from('admin_profiles').select('role').eq('user_id', targetUserId).maybeSingle();
  if (error) throw new RequestError('Unable to verify target permissions', 503);
  const targetRole = data?.role || 'user';
  if (!['user', 'admin', 'super_admin'].includes(targetRole)) throw new AccessError('Invalid target permissions');
  if (targetRole !== 'user' && role !== 'super_admin') throw new AccessError('Тільки Super Admin може керувати іншими адміністраторами');
}

async function listUsers({ supabaseAdmin }: AdminAccess) {
  const readRows = (table: string, columns: string, order: string, active = false) => collectPages<any>(async (offset, size) => {
    let query = supabaseAdmin.from(table).select(columns).order(order).range(offset, offset + size - 1);
    if (active) query = query.in('status', ['active', 'trialing']);
    const { data, error } = await query;
    if (error || !data) throw new RequestError('Unable to load users', 503);
    return data;
  });
  const [users, stats, subscriptions, activity, profiles] = await Promise.all([
    collectPages<any>(async (offset, size) => {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: offset / size + 1, perPage: size });
      if (error) throw error;
      return data.users;
    }),
    readRows('user_stats', 'user_id, total_time_seconds, last_active, is_terms_accepted', 'user_id'),
    readRows('user_subscriptions', 'id, user_id, plan_name, status, payment_id, starts_at, ends_at, cancel_at', 'id', true),
    readRows('user_activity_logs', 'user_id, searches_count', 'id'),
    readRows('admin_profiles', 'user_id, role, assigned_cities, allowed_tabs', 'user_id'),
  ]);

  const byUser = (items: any[]) => new Map(items.map(item => [item.user_id, item]));
  const statsByUser = byUser(stats), profileByUser = byUser(profiles);
  const subscriptionsByUser = Map.groupBy(subscriptions, item => item.user_id);
  const searches = new Map<string, number>();
  for (const log of activity) searches.set(log.user_id, (searches.get(log.user_id) ?? 0) + (log.searches_count || 0));

  return users.map(user => {
    const userStats = statsByUser.get(user.id), profile = profileByUser.get(user.id);
    const cities = profile?.assigned_cities || [];
    return {
      id: user.id,
      email: user.email,
      role: profile?.role || 'user',
      cities,
      assigned_cities: cities,
      allowed_tabs: profile?.allowed_tabs || ['dashboard'],
      plan: subscriptionState(subscriptionsByUser.get(user.id) ?? []).plan,
      rodo_accepted: user.user_metadata?.rodo_accepted || userStats?.is_terms_accepted || false,
      last_active: userStats?.last_active || user.last_sign_in_at,
      created_at: user.created_at,
      searches_count: searches.get(user.id) ?? 0,
    };
  }).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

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
  const { error } = await supabaseAdmin.auth.admin.deleteUser(targetUserId);
  if (error) throw new RequestError('Account deletion not confirmed; retry to reconcile its status', 503);
}

serveAdmin(async ({ access, body }) => {
  const { user, supabaseAdmin } = access;
  const { action, targetUserId, payload } = userManagementRequest(body, user.id);
  if (action === 'get_all') {
    requirePermission(access, 'users', "Тільки адміністратор з доступом до вкладки 'Користувачі' може переглядати список");
    return { users: await listUsers(access) };
  }

  await requireManageableTarget(access, targetUserId);
  const confirm = async (query: PromiseLike<{ data: unknown; error: unknown }>, failure: string) => {
    try { await rows(query); } catch { throw new RequestError(failure, 503); }
  };
  const updateProfile = (values: Record<string, unknown>) =>
    supabaseAdmin.from('admin_profiles').upsert({ user_id: targetUserId, ...values }, { onConflict: 'user_id' });

  switch (action) {
    case 'update_role':
      requirePermission(access, null, 'Тільки Super Admin може змінювати ролі');
      await confirm(supabaseAdmin.rpc('set_admin_role', { p_actor: user.id, p_target: targetUserId, p_role: payload.role }), 'Unable to update role');
      break;
    case 'update_cities':
      requirePermission(access, 'users.assign_cities', 'Тільки Super Admin або уповноважений адміністратор може призначати міста');
      await confirm(updateProfile({ assigned_cities: payload.cities }), 'Unable to assign cities');
      break;
    case 'update_tabs':
      requirePermission(access, null, 'Тільки Super Admin може призначати доступи до вкладок');
      await confirm(updateProfile({ allowed_tabs: payload.tabs }), 'Unable to assign permissions');
      break;
    case 'delete_user':
      requirePermission(access, 'users.delete', 'Тільки Super Admin або уповноважений адміністратор може видаляти користувачів');
      await deleteUser(access, targetUserId);
      break;
    case 'terminate_sessions':
      requirePermission(access, 'users.terminate', 'Тільки Super Admin або уповноважений адміністратор може примусово завершувати сесії');
      await confirm(supabaseAdmin.rpc('admin_terminate_user_sessions', { p_actor: user.id, p_target: targetUserId }), 'Unable to terminate sessions');
  }
  return { success: true };
}, { unavailable: 'User management failed' });
