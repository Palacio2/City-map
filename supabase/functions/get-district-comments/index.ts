import { serverClient } from '../_shared/db.ts';
import { serveJson } from '../_shared/http.ts';
import { readJsonObject, RequestError } from '../_shared/request.ts';
import { commentAvatar } from './avatar.ts';

const PAGE_SIZE = 50;

serveJson(async req => {
  const { districtId, offset = 0 } = await readJsonObject(req);
  if (typeof offset !== 'number' || !Number.isInteger(offset) || offset < 0 || offset > 100_000) throw new RequestError('Invalid offset');
  if (typeof districtId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(districtId)) throw new RequestError('Invalid district');
  const url = Deno.env.get('SUPABASE_URL') ?? '';
  const db = serverClient();
  const { data: district, error: districtError } = await db.from('districts').select('id, cities!inner(is_available)')
    .eq('id', districtId).eq('is_available', true).eq('cities.is_available', true).maybeSingle();
  if (districtError) throw districtError;
  if (!district) return { data: [], hasMore: false };
  // One extra row shows whether there is a next page.
  const { data, error } = await db.rpc('get_district_comments_with_users', { p_district_id: districtId })
    .eq('is_hidden', false).order('created_at', { ascending: false }).order('id').range(offset, offset + PAGE_SIZE);
  if (error) throw error;
  const comments = data.slice(0, PAGE_SIZE).filter(row => row.district_id === districtId && row.is_hidden === false);
  const avatars = comments.map(row => commentAvatar(row.avatar_url, row.user_id, url));
  const paths = [...new Set(avatars.flatMap(avatar => avatar.path ? [avatar.path] : []))];
  const signed = new Map<string, string>();
  if (paths.length) {
    const { data: images, error: imageError } = await db.storage.from('avatars').createSignedUrls(paths, 300);
    // Missing/deleted avatars fall back to the default icon; comments remain readable.
    if (!imageError) for (const image of images ?? []) {
      if (image.path && image.signedUrl && !image.error) signed.set(image.path, image.signedUrl);
    }
  }
  return { hasMore: data.length > PAGE_SIZE, data: comments.map((row, index) => ({
    id: row.id, district_id: row.district_id, user_id: row.user_id, content: row.content,
    rating: row.rating, is_hidden: false, created_at: row.created_at, full_name: row.full_name,
    avatar_url: signed.get(avatars[index].path ?? '') ?? avatars[index].url ?? null,
  })) };
}, { unavailable: 'Comments unavailable' });
