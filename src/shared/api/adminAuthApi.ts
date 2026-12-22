import { edgeRes } from './edgeClient';
import { supabase } from './supabaseClient';

export const adminAuthApi = {
  getSession: async () => await supabase.auth.getSession(),
  getAdminProfile: async (userId: string) => {
    const { data, error } = await supabase.from('admin_profiles').select('role, assigned_cities, allowed_tabs').eq('user_id', userId).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },
  insertAuthLog: () => edgeRes('admin-logs-manage', { action: 'insert_auth_log' })
};
