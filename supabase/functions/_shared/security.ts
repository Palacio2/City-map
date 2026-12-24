import { isAnonymousAuthorization, publishableKey } from './keys.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import type { Database } from '../../../shared/database.types.ts';
import { subscriptionState } from './subscriptionState.ts';
import { RequestError } from './request.ts';
import { HIDDEN_FIELDS, PAYMENTS_ENABLED } from '../../../shared/siteConfig.ts';
import { ACTIVE_STATUSES } from '../../../shared/planRules.ts';
import { visibleFields, type FieldRule, type UserAccess } from './fieldAccess.ts';
export { corsHeaders } from './http.ts';
export { serverClient as getDistrictDataClient } from './db.ts';
export type { UserAccess, FieldRule } from './fieldAccess.ts';
/** Reads only what anonymous visitors may see. */
export const getPublicClient = () => getSupabaseClient(null);
const getSupabaseClient = (authHeader: string | null) => createClient<Database>(
  Deno.env.get('SUPABASE_URL') ?? '', publishableKey(),
  authHeader ? { global: { headers: { Authorization: authHeader } } } : {},
);
/** The signed-in user and a client limited to that user's own rows. */
export async function requireUser(req: Request) {
  const header = req.headers.get('Authorization');
  if (!header || !/^Bearer\s+\S+$/i.test(header)) throw new RequestError('Unauthorized', 401);
  const db = getSupabaseClient(header);
  const { data: { user }, error } = await db.auth.getUser();
  // An unreachable Auth service says nothing about the session.
  if (error && (error.status ?? 500) >= 500) throw error;
  if (error || !user) throw new RequestError('Unauthorized', 401);
  return { user, db };
}
const free: UserAccess = { isFree: true, isPremium: false, isRealtor: false };
export async function getUserAccess(req: Request): Promise<UserAccess> {
  const header = req.headers.get('Authorization');
  if (!header || isAnonymousAuthorization(header)) return { ...free };
  // An expired session is reported, so the site renews it instead of quietly showing the guest preview.
  const { user, db } = await requireUser(req);
  if (!PAYMENTS_ENABLED) return { isFree: false, isPremium: true, isRealtor: true };
  const { data, error } = await db.from('user_subscriptions')
    .select('id, plan_name, status, payment_id, starts_at, ends_at, cancel_at')
    .eq('user_id', user.id).in('status', ACTIVE_STATUSES).limit(501);
  if (error || !data || data.length > 500) throw new Error('Subscription verification unavailable');
  const { plan } = subscriptionState(data);
  return { isFree: plan === 'free', isPremium: plan !== 'free', isRealtor: plan === 'realtor' };
}
// Read access rules per request so revoked fields do not remain public in a warm worker.
export async function getFieldsConfig(): Promise<FieldRule[]> {
  const { data, error } = await getPublicClient().from('fields_config')
    .select('field_code, is_premium, is_realtor_only, is_active, ui_group, data_type, ui_component').limit(1001);
  if (error || !data?.length || data.length > 1000) throw new Error('Field access configuration unavailable');
  const seen = new Set<string>();
  // A field without a rule is never served, so switched-off data disappears from every endpoint.
  return data.filter(field => !HIDDEN_FIELDS.includes(field.field_code)).map(field => {
    if (typeof field.field_code !== 'string' || !/^[a-z][a-z0-9_]*$/.test(field.field_code)
      || seen.has(field.field_code) || typeof field.is_premium !== 'boolean'
      || typeof field.is_realtor_only !== 'boolean' || typeof field.is_active !== 'boolean') {
      throw new Error('Invalid field access configuration');
    }
    seen.add(field.field_code);
    const { is_premium, is_realtor_only, is_active } = field;
    return { ...field, is_premium, is_realtor_only, is_active };
  });
}
export function stripRestrictedFields(data: Record<string, unknown> | null, fields: FieldRule[], access: UserAccess) {
  if (!data || typeof data !== 'object') return;
  const allowed = visibleFields(data, fields, access);
  for (const key of Object.keys(data)) if (!Object.hasOwn(allowed, key)) delete data[key];
}
