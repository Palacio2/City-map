import type { SupabaseClient } from 'npm:@supabase/supabase-js@2.112.2';
import type { Database, Json } from '../../../shared/database.types.ts';

export type { Json, TablesInsert, TablesUpdate } from '../../../shared/database.types.ts';
export type Db = SupabaseClient<Database>;
/** Values that came from JSON.parse. */
export type JsonObject = { [key: string]: Json | undefined };

/** SQL arguments accept null, but the generated types cannot express it. */
export const nullable = (value: string | null) => value as string;
