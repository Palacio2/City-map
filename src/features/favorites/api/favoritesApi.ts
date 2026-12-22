import { supabase } from '@/shared/api/supabaseClient';
import { fetchDistrictsByIds } from '@/shared/api/districtsApi';
import type { DistrictData } from '@/shared/types/district.types';

export const favoritesApi = {
  getFavorites: async (): Promise<DistrictData[]> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Unauthorized');
    
    const { data, error } = await supabase
      .from('favorite_districts')
      .select('district_id')
      .eq('user_id', session.user.id);
      
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) return [];

    return fetchDistrictsByIds(data.map(item => item.district_id));
  },
  addFavorite: async (districtId: string | number): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Unauthorized');
    const { error } = await supabase
      .from('favorite_districts')
      .insert({ district_id: String(districtId), user_id: session.user.id });
    if (error && error.code !== '23505') throw new Error(error.message);
  },
  removeFavorite: async (districtId: string | number): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Unauthorized');
    const { error } = await supabase
      .from('favorite_districts')
      .delete()
      .eq('district_id', String(districtId))
      .eq('user_id', session.user.id);
    if (error) throw new Error(error.message);
  }
};
