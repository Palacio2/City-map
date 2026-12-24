import { requireAction } from '../../../shared/authorization.ts';
import { objectValue, requiredId, rows, serveAdmin } from '../_shared/admin.ts';
import { RequestError } from '../_shared/request.ts';

serveAdmin(async ({ access, body: { action, payload } }) => {
  const { supabaseAdmin, user } = access;
  if (action === 'get_all') {
    requireAction(access, 'notifications');
    return { notifications: await rows(supabaseAdmin.from('global_notifications').select('*').order('created_at', { ascending: false })) };
  }

  requireAction(access, 'notifications.send');
  const input = objectValue(payload);
  if (action === 'delete') {
    await rows(supabaseAdmin.from('global_notifications').delete().eq('id', requiredId(input.id)));
    return { success: true };
  }
  if (action !== 'create' && action !== 'update_status') throw new RequestError('Unknown action');
  if (action === 'create') {
    if (!input.message || typeof input.message !== 'string' || input.message.length > 500) {
      throw new RequestError('Message must be 1-500 characters');
    }
    input.is_active = input.is_active === true;
  }
  await rows(supabaseAdmin.rpc('save_global_notification', { p_actor: user.id, p_action: action, p_payload: input }));
  return { success: true };
}, { unavailable: 'Notifications unavailable' });
