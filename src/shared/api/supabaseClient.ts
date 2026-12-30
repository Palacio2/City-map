import { AuthClient } from '@supabase/auth-js';
import { FunctionsClient } from '@supabase/functions-js';
import { PostgrestClient } from '@supabase/postgrest-js';
import { env } from '@/shared/config/env';
import { authStorage } from './authStorage';
import type { Database } from '@shared/database.types';

const KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY;
const address = (service: string) => new URL(`${service}/v1`, env.VITE_SUPABASE_URL).href;

const auth = new AuthClient({
  url: address('auth'),
  headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
  // The name that createClient gives, so that everyone stays signed in.
  storageKey: `sb-${new URL(env.VITE_SUPABASE_URL).hostname.split('.')[0]}-auth-token`,
  storage: authStorage,
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: true,
  flowType: 'implicit',
});

const sessionToken = async () => (await auth.getSession()).data.session?.access_token ?? null;

/** Every request carries the key of the site and the session of the person, or `guest` without one. */
const fetchAs = (guest: string | null): typeof fetch => async (input, init) => {
  const token = await sessionToken() ?? guest;
  const headers = new Headers(init?.headers);
  if (!headers.has('apikey')) headers.set('apikey', KEY);
  if (token && !headers.has('Authorization')) headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
};

const database = new PostgrestClient<Database>(address('rest'), { fetch: fetchAs(KEY) });

/** The parts of supabase-js that every visit needs; the whole library is a third larger. */
export const supabase = {
  auth,
  // Functions refuse a new publishable key in place of a session; an old one is a token itself.
  functions: new FunctionsClient(address('functions'), { customFetch: fetchAs(KEY.startsWith('sb_') ? null : KEY) }),
  from: database.from.bind(database) as typeof database.from,
  rpc: database.rpc.bind(database) as typeof database.rpc,
};

const loadWholeClient = async () => {
  const { createClient } = await import('@supabase/supabase-js');
  return createClient<Database>(env.VITE_SUPABASE_URL, KEY, { accessToken: sessionToken });
};
let wholeClient: ReturnType<typeof loadWholeClient> | null = null;

/** Files and live updates, downloaded on first use. Signing in stays with `supabase.auth`. */
export const loadSupabaseExtras = () => wholeClient ??= loadWholeClient().catch(error => {
  wholeClient = null;
  throw error;
});
