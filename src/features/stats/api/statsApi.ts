import type { Database } from '@shared/database.types';
import type { TrackedDistrict, WeeklyActivityData } from '../types';
import { supabase } from '@/shared/api/supabaseClient';

export interface DashboardData {
  stats: Database['public']['Tables']['user_stats']['Row'] | null;
  weeklyActivity: WeeklyActivityData[];
  trackedDistricts: TrackedDistrict[];
}

export const fetchDashboardData = async (): Promise<DashboardData> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Unauthorized');
  
  const userId = session.user.id;

  const [weeklyActivityRes, trackedDistrictsRes, userStatsRes] = await Promise.all([
    supabase.rpc('get_weekly_activity_stats', { uid: userId }),
    supabase.from('user_tracked_districts').select('*').eq('user_id', userId),
    supabase.from('user_stats').select('*').eq('user_id', userId).maybeSingle()
  ]);

  for (const result of [weeklyActivityRes, trackedDistrictsRes, userStatsRes]) {
    if (result.error) throw result.error;
  }

  return {
    stats: userStatsRes.data,
    weeklyActivity: weeklyActivityRes.data || [],
    trackedDistricts: trackedDistrictsRes.data || []
  };
};

export const updateUserTime = async (timeSpentMs: number): Promise<void> => {
  if (!Number.isFinite(timeSpentMs) || timeSpentMs < 1000) return;
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;
  // A delayed browser timer must still respect the server's bounded interval.
  const { error } = await supabase.rpc('update_user_time', {
    seconds: Math.min(600, Math.floor(timeSpentMs / 1000))
  });
  if (error) throw error;
};
