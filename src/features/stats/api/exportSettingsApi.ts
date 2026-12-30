import { loadSupabaseExtras, supabase } from '@/shared/api/supabaseClient';
import { accountAvatar, accountName } from '@/shared/utils/accountProfile';
import type { ExportProfileData } from '../types/comparison';

export const LOGO_URL_TTL_SECONDS = 3600;

export const fetchExportProfile = async (): Promise<ExportProfileData> => {
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) throw error;
  const meta = user?.user_metadata || {};

  let logoUrl: string | null = null;
  const avatar = accountAvatar(meta);
  // A picture kept by Google cannot be drawn into the PDF: its server does not allow reading it.
  if (avatar && !avatar.startsWith('https:')) {
    const { data } = await (await loadSupabaseExtras()).storage.from('avatars').createSignedUrl(avatar, LOGO_URL_TTL_SECONDS);
    logoUrl = data?.signedUrl || null;
  }

  return { agencyName: accountName(meta), phone: meta.phone || '', logoUrl };
};
