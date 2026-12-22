import { createClient } from '@supabase/supabase-js';
import { env } from '@/shared/config/env';
import { authStorage } from './authStorage';
import type { Database } from '@/shared/types/database.types';

export const supabase = createClient<Database>(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { storage: authStorage },
});
