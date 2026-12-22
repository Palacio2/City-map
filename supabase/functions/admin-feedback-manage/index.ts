import { hasAction, requireAction } from '../../../shared/authorization.js';
import { requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { cleanFeedbackAttachment, retryFeedbackAttachments } from '../_shared/feedbackDeletion.ts';
import { feedbackObjectPath } from '../_shared/feedbackStorage.ts';
import { RequestError } from '../_shared/request.ts';

async function listMessages(access: AdminAccess) {
  const { supabaseAdmin, user } = access;
  if (hasAction(access, 'feedback.delete')) await retryFeedbackAttachments(supabaseAdmin, user.id);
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
  const { supabaseAdmin, user } = access;
  if (action === 'get_messages') {
    requireAction(access, 'feedback');
    return { success: true, data: await listMessages(access) };
  }
  if (action === 'change_status') {
    requireAction(access, 'feedback.change_status');
    const messageId = requiredId(id);
    if (typeof newStatus !== 'string' || !newStatus) throw new RequestError('Missing newStatus');
    await rows(supabaseAdmin.from('contacts_messages').update({ status: newStatus }).eq('id', messageId));
    return { success: true };
  }
  if (action !== 'delete_message') throw new RequestError('Unknown action');
  requireAction(access, 'feedback.delete');
  const job = await rows(supabaseAdmin.rpc('delete_feedback_message', { p_actor: user.id, p_message: requiredId(id) }));
  return { success: true, cleanup_pending: job ? !(await cleanFeedbackAttachment(supabaseAdmin, user.id, job)) : false };
}, { unavailable: 'Feedback unavailable' });
