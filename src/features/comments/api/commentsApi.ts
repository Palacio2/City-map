import { z } from 'zod/mini';
import { callEdge } from '@/shared/api/edgeClient';
import { supabase } from '@/shared/api/supabaseClient';
import i18n from '@/shared/i18n/i18n';
import type { DistrictComment } from '../types';

/** Known fields are checked; a broken row must not take the whole district card down. */
const CommentsSchema = z.object({ hasMore: z._default(z.boolean(), false), data: z.array(z.object({
  id: z.string(), district_id: z.string(), user_id: z.string(), content: z.string(),
  rating: z.nullable(z.number()), is_hidden: z.nullable(z.boolean()), created_at: z.nullable(z.string()),
  full_name: z.nullish(z.string()), avatar_url: z.nullish(z.string()),
})) });

export interface CommentsPage {
  data: DistrictComment[];
  hasMore: boolean;
}

/** The server leaves out hidden comments. */
export const fetchComments = async (districtId: string, offset: number): Promise<CommentsPage> =>
  CommentsSchema.parse(await callEdge('get-district-comments', { body: { districtId, offset } }));

export const addComment = async (districtId: string, content: string, rating: number): Promise<DistrictComment> => {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error(i18n.t('stats.errors.auth_required'));

  const { data, error } = await supabase
    .from('district_comments')
    .insert([{
      district_id: districtId,
      user_id: session.user.id,
      content,
      rating
    }])
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};
