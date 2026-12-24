import { nullable } from '../_shared/dbTypes.ts';
import { serverClient } from '../_shared/db.ts';
import { publishableKey, isAnonymousAuthorization } from '../_shared/keys.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import type { Database } from '../../../shared/database.types.ts';
import { serveJson } from '../_shared/http.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { contactRecord } from './validation.ts';
import { verifyContactCaptcha } from './captcha.ts';

serveJson(async req => {
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const anon = publishableKey();
  const header = req.headers.get('Authorization');
  let userId: string | null = null;
  if (header && !isAnonymousAuthorization(header)) {
    if (!header.startsWith('Bearer ')) throw new RequestError('Unauthorized', 401);
    const auth = createClient<Database>(url, anon);
    const { data: { user }, error } = await auth.auth.getUser(header.slice(7));
    if (error || !user) throw new RequestError('Unauthorized', 401);
    userId = user.id;
  }
  const body = await readJsonObject(req);
  const record = contactRecord(body, userId, url);
  // The public contact form always requires a challenge. The in-app feedback
  // widget requires a verified account and retains its durable user quota.
  if (!userId || record.type === 'contact') await verifyContactCaptcha(body.captcha_token);
  const db = serverClient();
  const { data: allowed, error: quotaError } = await db.rpc('claim_contact_request', { p_email: record.email, p_user: nullable(userId) });
  if (quotaError) throw quotaError;
  if (allowed !== true) throw new RequestError('Too many contact requests. Please try again later.', 429);
  const { data, error } = await db.from('contacts_messages').insert(record).select('id').single();
  if (error) throw error;
  return { success: true, id: data.id };
}, { unavailable: 'Contact service unavailable' });
