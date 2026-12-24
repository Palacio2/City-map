import { supabase } from '@/shared/api/supabaseClient';
import { LEGAL_VERSION } from '@shared/siteConfig';

export const consentApi = {
  /** Agreement to an earlier edition does not count: the terms have changed since. */
  checkConsentStatus: async (userId: string): Promise<boolean> => {
    const { data, error } = await supabase
      .from('user_stats')
      .select('is_terms_accepted, terms_version')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) throw error;
    return Boolean(data?.is_terms_accepted) && data?.terms_version === LEGAL_VERSION;
  },
  /** The database sets the account and the time itself. */
  acceptConsent: async (): Promise<void> => {
    const { error } = await supabase.rpc('accept_terms', { p_version: LEGAL_VERSION });
    if (error) throw error;
  }
};
