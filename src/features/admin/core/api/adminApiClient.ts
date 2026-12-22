import { supabase } from '@/shared/api/supabaseClient';

/** Edge Functions put the reason into the response body; the SDK error only says "non-2xx status code". */
async function getErrorMessage(error: { message: string; context?: unknown }): Promise<string> {
    if (error.context instanceof Response) {
        try {
            const body: unknown = await error.context.clone().json();
            if (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string' && body.error) {
                return body.error;
            }
        } catch { /* Not a JSON body: keep the SDK message. */ }
    }
    return error.message;
}

export async function invokeAdminApi<T = unknown>(
    endpoint: string,
    body: Record<string, unknown>
): Promise<T> {
    const { data, error } = await supabase.functions.invoke(endpoint, { body });
    if (error) throw new Error(await getErrorMessage(error));
    if (data?.error) throw new Error(data.error);
    return (data?.data !== undefined ? data.data : data) as T;
}
