import { supabase } from './supabaseClient';

interface EdgeOptions {
  method?: 'GET' | 'POST';
  body?: Record<string, unknown>;
  signal?: AbortSignal;
}

/** A refused request. `reason` is the explanation from the function, `status` its HTTP code. */
export class EdgeError extends Error {
  constructor(message: string, readonly status: number | null, readonly reason: string | null) {
    super(reason ?? message);
    this.name = 'EdgeError';
  }
}

/** The function puts the reason into the response body; the SDK only says "non-2xx status code". */
async function explain(error: { message: string; context?: unknown }): Promise<EdgeError> {
  if (!(error.context instanceof Response)) return new EdgeError(error.message, null, null);
  const { status } = error.context;
  // A gateway failure may answer with HTML instead of JSON.
  const body: unknown = await error.context.clone().json().catch(() => null);
  const reason = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string' ? body.error : '';
  return new EdgeError(error.message, status, reason || null);
}

/** The only way the site calls a Supabase Edge Function. Returns the body as it came; check its shape. */
export async function callEdge(name: string, options: EdgeOptions = {}): Promise<unknown> {
  const { data, error } = await supabase.functions.invoke(name, options);
  if (error) throw await explain(error);
  if (typeof data?.error === 'string' && data.error) throw new EdgeError(data.error, 200, data.error);
  return data;
}

/** For functions that wrap their answer as `{ data }`. */
export async function edgeRes(name: string, body: Record<string, unknown> = {}): Promise<unknown> {
  const answer = await callEdge(name, { body });
  return answer && typeof answer === 'object' && 'data' in answer ? answer.data : answer;
}

export const isTooManyRequests = (error: unknown) => error instanceof EdgeError && error.status === 429;
