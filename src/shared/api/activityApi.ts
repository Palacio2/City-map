import type { TransformedDistrict } from '@/shared/types/district.types';
import { supabase } from './supabaseClient';

const activityLocation = ({ id, city, country }: TransformedDistrict) => ({ id, city, country });

async function recordActivity(action: string, write: () => PromiseLike<{ error: unknown }>): Promise<void> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    // Supabase reports database failures in the result instead of rejecting.
    const { error } = await write();
    if (error) throw error;
  } catch (err) { console.error(`Failed to ${action}:`, err); }
}

export const trackDistrictVisit = (district: TransformedDistrict): Promise<void> =>
  recordActivity('track visit', () => supabase.rpc('track_district_visit', { district_data: activityLocation(district) }));

export const registerComparisonEvent = (districts: TransformedDistrict[]): Promise<void> =>
  recordActivity('register comparison', () => supabase.rpc('register_comparison_event', { districts_payload: districts.map(activityLocation) }));
