import { AccessError } from '../../../shared/authorization.js';
import { errorDetails } from './errorDetails.ts';
import { RequestError } from './request.ts';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, sentry-trace, baggage',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Cache-Control': 'private, no-store',
};

export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { ...corsHeaders, ...headers } });

/** Messages written by our own SQL functions are safe to show; any other database text is not. */
function databaseError(error: unknown): RequestError | null {
  const { code, message } = (error ?? {}) as { code?: unknown; message?: unknown };
  switch (code) {
    case '23505': return new RequestError('Already exists', 409);
    case '23503': return new RequestError('Record is still in use', 409);
    case '42501': return new RequestError('Forbidden', 403);
    // A value of the wrong type or outside its limits is a mistake in the request, not an outage.
    case '22P02': case '22003': case '22007': case '22008': case '23502': case '23514': return new RequestError('Invalid value');
    case 'P0001': case 'P0002': case '22023': return new RequestError(String(message ?? 'Invalid request'));
    default: return null;
  }
}

interface JsonEndpointOptions {
  readonly methods?: readonly string[];
  /** Shown instead of the internal reason when something unexpected fails. */
  readonly unavailable?: string;
}

/** One JSON endpoint: CORS, allowed methods, and errors without internal details. */
export function serveJson(
  handler: (req: Request) => Promise<unknown>,
  { methods = ['POST'], unavailable = 'Service unavailable' }: JsonEndpointOptions = {},
) {
  Deno.serve(async (req: Request) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
    if (!methods.includes(req.method)) {
      return json({ error: 'Method not allowed' }, 405, { Allow: [...methods, 'OPTIONS'].join(', ') });
    }
    try {
      const result = await handler(req);
      return result instanceof Response ? result : json(result);
    } catch (error) {
      const known = error instanceof RequestError || error instanceof AccessError ? error : databaseError(error);
      if (known) return json({ error: known.message }, known.status);
      console.error(unavailable, errorDetails(error));
      return json({ error: unavailable }, 503);
    }
  });
}
