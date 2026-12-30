// Stored URLs are locators, never public download grants. Only sign this
// project's bucket and a filename belonging to the requested district.
export function districtPhotoPath(value: unknown, districtId: string): string | null {
  if (typeof value !== 'string' || !/^[0-9a-f-]{36}$/i.test(districtId)) return null;
  let path = value;
  if (/^https?:/i.test(value)) {
    try {
      const url = new URL(value);
      if (url.origin !== new URL(Deno.env.get('SUPABASE_URL') ?? '').origin || url.search || url.hash) return null;
      const prefix = '/storage/v1/object/public/district-photos/';
      if (!url.pathname.startsWith(prefix)) return null;
      path = decodeURIComponent(url.pathname.slice(prefix.length));
    } catch { return null; }
  }
  return new RegExp(`^${districtId}-[0-9]+\\.(?:webp|jpe?g|png)$`, 'i').test(path) ? path : null;
}

/** A copy for cards lies beside the photo under the same name. */
export const smallPhotoPath = (path: string) => `small/${path}`;
/** Files to remove together with the photos. */
export const withSmallCopies = (paths: string[]) => paths.flatMap(path => [path, smallPhotoPath(path)]);

/** The upload time in the file name makes a replaced photo a new address, so browsers may keep the old answer. */
function districtPhotoUrl(districtId: string, stored: string): string {
  const version = /-(\d+)\.\w+$/.exec(stored)?.[1];
  return `${Deno.env.get('SUPABASE_URL')}/functions/v1/get-district-photo?id=${encodeURIComponent(districtId)}${version ? `&v=${version}` : ''}`;
}

export async function signDistrictPhoto(db: { storage: { from: (bucket: string) => { createSignedUrl: (path: string, seconds: number) => Promise<{ data: { signedUrl: string } | null; error: unknown }> } } }, value: unknown, districtId: string, seconds = 60, isSmall = false) {
  const path = districtPhotoPath(value, districtId);
  if (!path) return null;
  const bucket = db.storage.from('district-photos');
  if (isSmall) {
    const { data } = await bucket.createSignedUrl(smallPhotoPath(path), seconds);
    if (data?.signedUrl) return data.signedUrl;
    // No copy: the photo itself is shown.
  }
  const { data, error } = await bucket.createSignedUrl(path, seconds);
  if (error || !data?.signedUrl) throw new Error('Photo unavailable');
  return data.signedUrl;
}

interface PhotoRow {
  photo_url?: string | null; description?: string | null; is_main?: boolean | null;
  author?: string | null; license?: string | null; license_url?: string | null; source_url?: string | null;
}

const webAddress = (value?: string | null) => value && /^https?:\/\//i.test(value) ? value : null;

/** PostgREST returns an embedded relation as an object or as an array, depending on its constraints. */
export const firstRow = <T>(value: T | T[] | null | undefined): T | null =>
  (Array.isArray(value) ? value[0] : value) ?? null;

export function districtPhotoFields(district: { id: string; name: string; district_photos?: PhotoRow | PhotoRow[] | null }) {
  const photos = district.district_photos;
  const main = (Array.isArray(photos) ? photos.find(photo => photo.is_main) : null) ?? firstRow(photos);
  return {
    photo_url: main?.photo_url ? districtPhotoUrl(district.id, main.photo_url) : null,
    photo_credit: main?.photo_url && main.author
      ? { author: main.author, license: main.license ?? null, licenseUrl: webAddress(main.license_url), sourceUrl: webAddress(main.source_url) }
      : null,
    photo_description: main?.description || district.name,
  };
}
