const isUrl = (value: string) => { try { return /^https?:$/.test(new URL(value).protocol); } catch { return false; } };

/** Checked by hand: a schema library here would be downloaded before the first screen. */
function required(name: string, value: string | undefined, isValid: (value: string) => boolean = Boolean): string {
  if (!value || !isValid(value)) throw new Error(`Invalid or missing ${name}`);
  return value;
}

export const env = {
  VITE_SUPABASE_URL: required('VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL, isUrl),
  VITE_SUPABASE_PUBLISHABLE_KEY: required('VITE_SUPABASE_PUBLISHABLE_KEY',
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY),
};
if (env.VITE_SUPABASE_PUBLISHABLE_KEY.startsWith('sb_secret_')) throw new Error('A server secret cannot be used in the browser');
