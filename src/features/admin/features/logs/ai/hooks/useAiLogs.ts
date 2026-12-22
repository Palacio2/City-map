import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/shared/api/supabaseClient';
import { useTranslation } from 'react-i18next';
import { useModals } from '@/features/admin/core/context/ModalContext';
import { adminLogsApi } from '@/features/admin/features/logs/api/adminLogsApi';
import type { AiLogItem } from '@/features/admin/core/types/ui.types';

export type { AiLogItem };

export const useAiLogs = (canManageAi: boolean) => {
    const { t } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const queryClient = useQueryClient();

    const { data: logs = [], isLoading: loading, refetch } = useQuery<AiLogItem[]>({
        queryKey: ['aiLogs'],
        queryFn: async () => {
            return await adminLogsApi.getAiLogs() as AiLogItem[];
        },
        refetchInterval: 30000
    });

    const systemLog = logs.find((l: AiLogItem) => l.log_type === 'system');
    const aiEnabled = systemLog ? systemLog.system_action === 'enabled_ai' : true;

    const toggleMutation = useMutation({
        mutationFn: async () => {
            const { data: { user }, error: authError } = await supabase.auth.getUser();
            if (authError) throw authError;
            if (!user) throw new Error(t('admin_ai.tab.user_not_found'));

            const newAction = aiEnabled ? 'disabled_ai' : 'enabled_ai';
            await adminLogsApi.insertAiLog({
                user_id: user.id,
                user_email: user.email || '',
                log_type: 'system',
                system_action: newAction
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['aiLogs'] });
            showAlert(
                t('common.success'), 
                aiEnabled ? t('admin_ai.tab.ai_disabled_msg') : t('admin_ai.tab.ai_enabled_msg'), 
                'success'
            );
        },
        onError: (err: unknown) => {
            const msg = err instanceof Error ? err.message : t('admin_ai.tab.save_error');
            showAlert(t('common.error'), msg, 'error');
        }
    });

    const toggleAi = () => {
        if (!canManageAi) return;
        showConfirm(
            t('admin_ai.tab.confirm_title'),
            t('admin_ai.tab.confirm_toggle'),
            () => toggleMutation.mutate(),
            {
                confirmText: aiEnabled ? t('admin_ai.tab.turn_off') : t('admin_ai.tab.turn_on'),
                confirmVariant: aiEnabled ? 'danger' : 'primary'
            }
        );
    };

    return { 
        aiEnabled, 
        logs, 
        loading, 
        saving: toggleMutation.isPending, 
        toggleAi, 
        fetchData: refetch 
    };
};