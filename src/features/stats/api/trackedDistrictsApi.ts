import { z } from 'zod/mini';
import { callEdge } from '@/shared/api/edgeClient';
import { supabase } from '@/shared/api/supabaseClient';
import i18n from '@/shared/i18n/i18n';
import type { TrackedDistrictPayload, TrackedDistrict } from '../types';

const TrackedSchema = z.array(z.custom<TrackedDistrict>(row => Boolean(row) && typeof row === 'object' && 'id' in (row as object)));

export const fetchTrackedDistrictsWithStats = async (): Promise<TrackedDistrict[]> =>
  TrackedSchema.parse(await callEdge('get-tracked-districts'));

export const addTrackedDistrict = async (payload: TrackedDistrictPayload): Promise<TrackedDistrict> => {
  const { data, error } = await supabase
    .from('user_tracked_districts')
    .insert([{
      country: payload.country,
      city: payload.city,
      district: payload.district,
      district_id: payload.districtId
    }])
    .select()
    .single();

  if (error) {
    throw new Error(error.code === '23505' ? i18n.t('stats.errors.already_added') : i18n.t('stats.errors.add_failed'));
  }
  return data;
};

export const removeTrackedDistrict = async (id: string): Promise<boolean> => {
  const { error } = await supabase
    .from('user_tracked_districts')
    .delete()
    .eq('id', id);

  if (error) throw new Error(i18n.t('stats.errors.delete_error'));
  return true;
};
