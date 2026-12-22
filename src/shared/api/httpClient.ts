import { supabase } from './supabaseClient';

/** Ends with "/api"; a tunnel in front of a local server answers with its own page without the header. */
const LOCAL_API_URL = import.meta.env.VITE_API_URL || '';
const TUNNEL_HEADERS = { 'ngrok-skip-browser-warning': 'true' };

export const pingLocal = async (): Promise<boolean> =>
  (await fetch(`${LOCAL_API_URL}/health`, { headers: TUNNEL_HEADERS })).ok;

/** Authenticated request to the Node parser server. */
export const requestLocal = async (endpoint: string, method: string = 'GET', body: Record<string, unknown> | null = null, isText: boolean = false, signal?: AbortSignal) => {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const options: RequestInit = {
    method,
    signal,
    headers: {
      'Content-Type': 'application/json',
      ...TUNNEL_HEADERS,
      ...(token && { 'Authorization': `Bearer ${token}` })
    }
  };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${LOCAL_API_URL}${endpoint}`, options);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP Error ${response.status}`);
  }
  return isText ? await response.text() : await response.json();
};
