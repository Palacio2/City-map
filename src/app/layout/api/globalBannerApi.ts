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
