import { supabase } from '@/shared/api/supabaseClient';

export const consentApi = {
  checkConsentStatus: async (): Promise<boolean> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return false;

    const { data, error } = await supabase
      .from('user_stats')
      .select('is_terms_accepted')
      .eq('user_id', session.user.id)
      .maybeSingle();

    if (error) throw error;
    return data?.is_terms_accepted || false;
  },
  acceptConsent: async (): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Unauthorized');

    const { error } = await supabase
      .from('user_stats')
      .upsert({
        user_id: session.user.id,
        is_terms_accepted: true,
        terms_accepted_at: new Date().toISOString()
      }, { onConflict: 'user_id' });

    if (error) throw error;
  },
  /** Copies the decision to auth metadata, which is only a fallback for the database record. */
  syncConsentMetadata: async (accepted: boolean): Promise<void> => {
    await supabase.auth.updateUser({ data: { rodo_accepted: accepted } });
  }
};
