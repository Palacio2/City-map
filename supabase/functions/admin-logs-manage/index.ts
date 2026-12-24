import { requireAction } from '../../../shared/authorization.ts';
import { objectValue, rows, serveAdmin } from '../_shared/admin.ts';
import { RequestError } from '../_shared/request.ts';

const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function timestamp(value: unknown): string {
  if (typeof value !== 'string' || !TIMESTAMP.test(value) || !Number.isFinite(Date.parse(value))) throw new RequestError('Invalid log date');
  return value;
}

serveAdmin(async ({ req, access, body: { action, limit = 100, from, to, before, log } }) => {
  const { user, supabaseAdmin } = access;
  if (!Number.isInteger(limit) || Number(limit) < 1 || Number(limit) > 500) throw new RequestError('Invalid log limit');

  switch (action) {
    case 'get_audit_logs': {
      requireAction(access, 'audit');
      let query = supabaseAdmin.from('audit_logs').select('*')
        .order('created_at', { ascending: false }).order('id', { ascending: false }).limit(Number(limit));
      // The browser sends the borders of a day in its own time zone.
      if (from) query = query.gte('created_at', timestamp(from));
      if (to) query = query.lt('created_at', timestamp(to));
      if (before) {
        const last = objectValue(before, 'log position');
        const time = timestamp(last.created_at);
        if (typeof last.id !== 'string' || !UUID.test(last.id)) throw new RequestError('Invalid log position');
        query = query.or(`created_at.lt."${time}",and(created_at.eq."${time}",id.lt.${last.id})`);
      }
      return { data: await rows(query) };
    }
    case 'get_ai_logs': {
      requireAction(access, 'ai');
      const [logs, settings] = await Promise.all([
        rows(supabaseAdmin.from('ai_system_logs').select('*').order('created_at', { ascending: false }).limit(Number(limit))),
        rows(supabaseAdmin.from('ai_settings').select('enabled')),
      ]);
      return { data: { logs, enabled: settings?.[0]?.enabled === true } };
    }
    case 'insert_ai_log': {
      requireAction(access, 'ai.toggle');
      const { system_action } = objectValue(log, 'log');
      if (typeof system_action !== 'string' || system_action.length > 1000) throw new RequestError('Invalid system action');
      if (['enabled_ai', 'disabled_ai'].includes(system_action)) {
        // Changes the setting that gemini-chat reads and writes the log line together with it.
        await rows(supabaseAdmin.rpc('set_ai_enabled', { p_actor: user.id, p_enabled: system_action === 'enabled_ai' }));
        break;
      }
      await rows(supabaseAdmin.from('ai_system_logs')
        .insert([{ log_type: 'client_event', system_action, user_id: user.id, user_email: user.email }]));
      break;
    }
    case 'insert_auth_log':
      await rows(supabaseAdmin.from('audit_logs').insert([{
        admin_id: user.id, action: 'verified_admin_session', target_table: 'auth', record_id: user.id,
        new_data: { user_email: user.email, ip: req.headers.get('x-forwarded-for') || 'Unknown IP', timestamp: new Date().toISOString() },
      }]));
      break;
    default: throw new RequestError('Unknown action');
  }
  return { success: true };
}, { maxBytes: 16_384, unavailable: 'Log service unavailable' });
