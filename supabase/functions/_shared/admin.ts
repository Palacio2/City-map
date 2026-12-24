import { verifyAdminUser } from './auth.ts';
import type { JsonObject } from './dbTypes.ts';
import { serveJson } from './http.ts';
import { readJsonObject, RequestError } from './request.ts';

export type AdminAccess = Awaited<ReturnType<typeof verifyAdminUser>>;

interface AdminRequest {
  readonly req: Request;
  readonly access: AdminAccess;
  readonly body: Record<string, unknown>;
}

/** An admin endpoint: the account, its role and MFA are verified before the body is read. */
export function serveAdmin(
  handler: (request: AdminRequest) => Promise<unknown>,
  { maxBytes, unavailable }: { readonly maxBytes?: number; readonly unavailable?: string } = {},
) {
  serveJson(async req => {
    const access = await verifyAdminUser(req);
    return handler({ req, access, body: await readJsonObject(req, maxBytes, true) });
  }, { unavailable });
}

/** An object from the request body, which is JSON by construction. */
export function objectValue(value: unknown, name = 'payload'): JsonObject {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new RequestError(`Invalid ${name}`);
  return value as JsonObject;
}

export function requiredId(value: unknown, name = 'id'): string {
  if ((typeof value !== 'string' && typeof value !== 'number') || value === '') throw new RequestError(`Missing ${name}`);
  return String(value);
}

/** Awaits a query and returns its rows, throwing the database error if there is one. */
export async function rows<T>(query: PromiseLike<{ data: T; error: unknown }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
