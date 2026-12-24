import { AccessError, requireAction } from '../../../shared/authorization.ts';
import { requiredId, rows, serveAdmin, type AdminAccess } from '../_shared/admin.ts';
import { firstRow } from '../_shared/districtPhoto.ts';
import { collectPages } from '../_shared/pagination.ts';
import { RequestError } from '../_shared/request.ts';

/** Moderators may only act on comments in the cities assigned to them. */
async function requireCommentInScope({ supabaseAdmin, isSuperAdmin, assignedCities }: AdminAccess, id: string) {
  if (isSuperAdmin) return;
  const comment = await rows(supabaseAdmin.from('district_comments').select('districts (city_id)').eq('id', id).maybeSingle());
  const cityId = firstRow<{ city_id: string }>(comment?.districts)?.city_id;
  if (!cityId || !assignedCities.includes(cityId)) throw new AccessError('Forbidden: comment outside assigned cities');
}

function listComments({ supabaseAdmin, isSuperAdmin, assignedCities }: AdminAccess) {
  if (!isSuperAdmin && !assignedCities.length) return [];
  return collectPages<unknown>(async (offset, size) => {
    let query = supabaseAdmin.from('district_comments')
      .select(isSuperAdmin ? '*, districts (city_id)' : '*, districts!inner (city_id)');
    if (!isSuperAdmin) query = query.in('districts.city_id', assignedCities);
    return await rows(query.order('created_at', { ascending: false }).order('id').range(offset, offset + size - 1)) ?? [];
  });
}

serveAdmin(async ({ access, body: { action, payload } }) => {
  requireAction(access, 'comments');
  if (action === 'getComments') return { data: await listComments(access) };

  const { id: rawId, isHidden } = (payload ?? {}) as { id?: unknown; isHidden?: unknown };
  const comments = access.supabaseAdmin.from('district_comments');
  if (action === 'hideComment') {
    requireAction(access, 'comments.hide');
    if (typeof isHidden !== 'boolean') throw new RequestError('Invalid visibility');
    const id = requiredId(rawId);
    await requireCommentInScope(access, id);
    await rows(comments.update({ is_hidden: isHidden }).eq('id', id));
  } else if (action === 'deleteComment') {
    requireAction(access, 'comments.delete');
    const id = requiredId(rawId);
    await requireCommentInScope(access, id);
    await rows(comments.delete().eq('id', id));
  } else throw new RequestError('Unknown action');
  return { success: true };
}, { unavailable: 'Comments unavailable' });
