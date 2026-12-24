import { hasAction, requireAction } from '../../../shared/authorization.ts';
import { FEEDBACK_STATUSES } from '../../../shared/feedback.ts';
import { requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { cleanFeedbackAttachment, retryFeedbackAttachments, type FeedbackDeletionJob } from '../_shared/feedbackDeletion.ts';
import { collectPages } from '../_shared/pagination.ts';
import { feedbackObjectPath } from '../_shared/feedbackStorage.ts';
import { RequestError } from '../_shared/request.ts';

async function listMessages(access: AdminAccess) {
  const { supabaseAdmin, user } = access;
  if (hasAction(access, 'feedback.delete')) await retryFeedbackAttachments(supabaseAdmin, user.id);
  const messages = await collectPages(async (offset, size) => await rows(supabaseAdmin.from('contacts_messages').select('*')
    .order('created_at', { ascending: false }).order('id').range(offset, offset + size - 1)) ?? []);
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const paths = messages.map(message => feedbackObjectPath(message.screenshot_url, url));
  const uploaded = [...new Set(paths.filter(path => path !== null))];
  const signed = new Map<string | null, string>();
  if (uploaded.length) {
    const { data, error } = await supabaseAdmin.storage.from('feedback_images').createSignedUrls(uploaded, 900);
    if (error) console.warn('Unable to sign feedback attachments');
    for (const image of data ?? []) if (image.signedUrl && !image.error) signed.set(image.path, image.signedUrl);
  }
  return messages.map((message, index) => ({ ...message, screenshot_url: signed.get(paths[index]) ?? null }));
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
    const status = FEEDBACK_STATUSES.find(value => value === newStatus);
    if (!status) throw new RequestError('Invalid status');
    await rows(supabaseAdmin.from('contacts_messages').update({ status }).eq('id', messageId));
    return { success: true };
  }
  if (action !== 'delete_message') throw new RequestError('Unknown action');
  requireAction(access, 'feedback.delete');
  const job = await rows(supabaseAdmin.rpc('delete_feedback_message', { p_actor: user.id, p_message: requiredId(id) }));
  return { success: true, cleanup_pending: job ? !(await cleanFeedbackAttachment(supabaseAdmin, user.id, job as unknown as FeedbackDeletionJob)) : false };
}, { unavailable: 'Feedback unavailable' });
