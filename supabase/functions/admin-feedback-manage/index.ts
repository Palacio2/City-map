import { AccessError } from '../../../shared/authorization.js';
import { requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { cleanFeedbackAttachment, retryFeedbackAttachments } from '../_shared/feedbackDeletion.ts';
import { canManageFeedback, feedbackObjectPath } from '../_shared/feedbackStorage.ts';
import { RequestError } from '../_shared/request.ts';

async function listMessages({ role, allowedTabs, supabaseAdmin, user }: AdminAccess) {
  if (canManageFeedback(role, allowedTabs, 'delete_message')) await retryFeedbackAttachments(supabaseAdmin, user.id);
  const messages = await rows(supabaseAdmin.from('contacts_messages').select('*').order('created_at', { ascending: false })) ?? [];
  return Promise.all(messages.map(async message => {
    const path = feedbackObjectPath(message.screenshot_url, Deno.env.get('SUPABASE_URL') ?? '');
    if (!path) return { ...message, screenshot_url: null };
    const { data: signed, error } = await supabaseAdmin.storage.from('feedback_images').createSignedUrl(path, 900);
    if (error) console.warn('Unable to sign feedback attachment');
    return { ...message, screenshot_url: signed?.signedUrl ?? null };
  }));
}

serveAdmin(async ({ access, body: { action, id, newStatus } }) => {
  const { role, allowedTabs, supabaseAdmin, user } = access;
  if (!canManageFeedback(role, allowedTabs, String(action))) throw new AccessError('Forbidden');

  if (action === 'get_messages') return { success: true, data: await listMessages(access) };
  const messageId = requiredId(id);
  if (action === 'change_status') {
    if (typeof newStatus !== 'string' || !newStatus) throw new RequestError('Missing newStatus');
    await rows(supabaseAdmin.from('contacts_messages').update({ status: newStatus }).eq('id', messageId));
    return { success: true };
  }
  const job = await rows(supabaseAdmin.rpc('delete_feedback_message', { p_actor: user.id, p_message: messageId }));
  return { success: true, cleanup_pending: job ? !(await cleanFeedbackAttachment(supabaseAdmin, user.id, job)) : false };
}, { unavailable: 'Feedback unavailable' });
