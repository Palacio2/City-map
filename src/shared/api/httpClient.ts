import { supabase } from './supabaseClient';

const LOCAL_API_URL = import.meta.env.VITE_API_URL || '';

/** Authenticated request to the Node parser server. */
export const requestLocal = async (endpoint: string, method: string = 'GET', body: Record<string, unknown> | null = null, isText: boolean = false, signal?: AbortSignal) => {
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token;

  const options: RequestInit = {
    method,
    signal,
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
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
