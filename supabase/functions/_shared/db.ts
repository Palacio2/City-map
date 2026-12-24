import { createClient } from 'npm:@supabase/supabase-js@2.112.2';
import type { Database } from '../../../shared/database.types.ts';
import type { Db } from './dbTypes.ts';
import { secretKey } from './keys.ts';

/** Full access for the server itself. Callers must check ownership and strip fields before returning data. */
export function serverClient(headers?: Record<string, string>): Db {
  const url = Deno.env.get('SUPABASE_URL');
  if (!url) throw new Error('Missing SUPABASE_URL');
  return createClient<Database>(url, secretKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
    ...(headers && { global: { headers } }),
  });
}
