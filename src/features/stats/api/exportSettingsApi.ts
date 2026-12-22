import { supabase } from '@/shared/api/supabaseClient';
import type { ExportProfileData } from '../types/comparison';

export const LOGO_URL_TTL_SECONDS = 3600;

export const fetchExportProfile = async (): Promise<ExportProfileData> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  const meta = user?.user_metadata || {};

  let logoUrl: string | null = null;
  if (meta.avatar_url) {
    const { data } = await supabase.storage.from('avatars').createSignedUrl(meta.avatar_url, LOGO_URL_TTL_SECONDS);
    logoUrl = data?.signedUrl || null;
  }

  return { agencyName: meta.full_name || '', phone: meta.phone || '', logoUrl };
};
