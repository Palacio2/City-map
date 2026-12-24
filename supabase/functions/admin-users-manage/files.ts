import type { SupabaseClient } from 'npm:@supabase/supabase-js@2.112.2';

const PAGE = 100;
/** Every upload of an account lies in a folder named by its id. */
const BUCKETS = ['avatars', 'feedback_images'];

/** Runs before the account disappears: afterwards nobody would know whose files these were. */
export async function removeAccountFiles(db: SupabaseClient, userId: string) {
  for (const bucket of BUCKETS) {
    const storage = db.storage.from(bucket);
    for (let page = 0; ; page++) {
      if (page === PAGE) throw new Error('Too many account files');
      const { data, error } = await storage.list(userId, { limit: PAGE });
      if (error) throw error;
      if (!data?.length) break;
      const { error: removeError } = await storage.remove(data.map(file => `${userId}/${file.name}`));
      if (removeError) throw removeError;
    }
  }
}
