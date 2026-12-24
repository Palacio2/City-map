import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';
import type { AiLogItem, AuditLogItem } from '@/features/admin/core/types/ui.types';

const LOGS_ENDPOINT = 'admin-logs-manage';

export const AUDIT_PAGE_SIZE = 100;
export type AuditLogPosition = Pick<AuditLogItem, 'created_at' | 'id'>;

/** The borders of a day in the browser's time zone: the table shows local time as well. */
function localDayRange(date: string) {
    if (!date) return {};
    const from = new Date(`${date}T00:00:00`);
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    return { from: from.toISOString(), to: to.toISOString() };
}

export const adminLogsApi = {
    getAiLogs: async (limit: number = 50) =>
        await invokeAdminApi<{ logs: AiLogItem[]; enabled: boolean }>(LOGS_ENDPOINT, { action: 'get_ai_logs', limit }),

    insertAiLog: (log: Record<string, unknown>) =>
        invokeAdminApi(LOGS_ENDPOINT, { action: 'insert_ai_log', log }),

    getAuditLogs: async ({ date, before }: { date: string; before?: AuditLogPosition }) =>
        await invokeAdminApi<AuditLogItem[] | null>(LOGS_ENDPOINT, {
            action: 'get_audit_logs', limit: AUDIT_PAGE_SIZE, before, ...localDayRange(date),
        }) ?? [],
};
