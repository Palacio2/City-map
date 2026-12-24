import { invokeAdminApi } from '@/features/admin/core/api/adminApiClient';
import type { AiLogItem, AuditLogItem } from '@/features/admin/core/types/ui.types';

const LOGS_ENDPOINT = 'admin-logs-manage';

export const adminLogsApi = {
    getAiLogs: async (limit: number = 50) =>
        await invokeAdminApi<{ logs: AiLogItem[]; enabled: boolean }>(LOGS_ENDPOINT, { action: 'get_ai_logs', limit }),

    insertAiLog: (log: Record<string, unknown>) =>
        invokeAdminApi(LOGS_ENDPOINT, { action: 'insert_ai_log', log }),

    getAuditLogs: async (limit: number = 100, selectedDate?: string) =>
        await invokeAdminApi<AuditLogItem[] | null>(LOGS_ENDPOINT, { action: 'get_audit_logs', limit, selectedDate }) ?? [],
};
