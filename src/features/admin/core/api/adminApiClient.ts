import { edgeRes } from '@/shared/api/edgeClient';

export const invokeAdminApi = async <T = unknown>(endpoint: string, body: Record<string, unknown>): Promise<T> =>
    await edgeRes(endpoint, body) as T;
