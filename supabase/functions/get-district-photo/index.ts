import { getDistrictDataClient, corsHeaders } from '../_shared/security.ts';
import { signDistrictPhoto } from '../_shared/districtPhoto.ts';

/** The browser may reuse the answer, but only while the link in it still works for a while. */
const SIGNED_FOR_SECONDS = 3600;
const CACHED_FOR_SECONDS = 3000;

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'GET') return new Response(null, { status: 405, headers: corsHeaders });
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id') ?? '';
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return new Response(null, { status: 400, headers: corsHeaders });
  let stage = 'client';
  try {
    const db = getDistrictDataClient();
    stage = 'district';
    const { data, error } = await db.from('districts')
      .select('id, district_photos(photo_url,is_main), cities!inner(is_available)')
      .eq('id', id).eq('is_available', true).eq('cities.is_available', true).maybeSingle();
    if (error) throw error;
    const photos = data?.district_photos;
    const photo = Array.isArray(photos) ? photos.find(item => item.is_main) ?? photos[0] : photos;
    stage = 'storage';
    const signed = await signDistrictPhoto(db, photo?.photo_url, id, SIGNED_FOR_SECONDS, searchParams.get('size') === 'small');
    if (!signed) return new Response(null, { status: 404, headers: corsHeaders });
    return new Response(null, { status: 302, headers: { ...corsHeaders, 'Cache-Control': `private, max-age=${CACHED_FOR_SECONDS}`, Location: signed } });
  } catch (error) {
    const code = error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
      && /^[A-Z0-9_]{1,20}$/.test(error.code) ? error.code : 'UNAVAILABLE';
    console.error('District photo failed', { stage, code });
    return new Response(null, { status: 503, headers: corsHeaders });
  }
});
