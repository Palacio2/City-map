import { supabase } from '@/shared/api/supabaseClient';

export const adminLogsApi = {
    getAiLogs: async (limit: number = 50) => {
        const { data, error } = await supabase.functions.invoke('admin-logs-manage', {
            body: { action: 'get_ai_logs', limit }
        });
        if (error) throw error;
        return data.data || [];
    },

    insertAiLog: async (log: Record<string, unknown>) => {
        const { error } = await supabase.functions.invoke('admin-logs-manage', {
            body: { action: 'insert_ai_log', log }
        });
        if (error) throw error;
    },

    getAuditLogs: async (limit: number = 100, selectedDate?: string) => {
        const { data, error } = await supabase.functions.invoke('admin-logs-manage', {
            body: { action: 'get_audit_logs', limit, selectedDate }
        });
        if (error) throw error;
        return data.data || [];
    },

    getAdminUsersList: async () => {
        const { data, error } = await supabase.functions.invoke('admin-users-list');
        if (error) throw error;
        return data.users || [];
    },
};
