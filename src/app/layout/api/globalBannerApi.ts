import { supabase } from '@/shared/api/supabaseClient';
import type { BannerData } from '../types';

export const fetchGlobalBanner = async (): Promise<BannerData | null> => {
  const { data, error } = await supabase
    .from('global_notifications')
    .select('*')
    .eq('is_active', true)
    .maybeSingle();

  if (error) throw error;
  return (data as BannerData) || null;
};

/** Calls `onChange` after every banner update; returns the unsubscribe function. */
export const subscribeToGlobalBanner = (onChange: () => void): (() => void) => {
  // The client reuses a channel by name until the server confirms leaving, and
  // subscribing to a leaving channel does nothing. The layout remounts on sign-in
  // and sign-out, so every subscription needs its own name.
  const channel = supabase
    .channel(`public:global_notifications:${crypto.randomUUID()}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'global_notifications' }, onChange)
    .subscribe();

  return () => { void supabase.removeChannel(channel); };
};
