import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useModals } from '@/features/admin/core/context/useModals';
import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { adminLogsApi } from '../../api/adminLogsApi';

export const useAiLogs = (canManageAi: boolean) => {
    const { t } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const { currentAdmin } = useAdmin();
    const queryClient = useQueryClient();

    const { data: logs = [], isLoading: loading, isLoadingError: isError, refetch } = useQuery({
        queryKey: adminQueryKeys.aiLogs,
        queryFn: () => adminLogsApi.getAiLogs(),
        refetchInterval: 30000
    });

    const systemLog = logs.find(l => l.log_type === 'system');
    const aiEnabled = systemLog ? systemLog.system_action === 'enabled_ai' : true;

    const toggleMutation = useMutation({
        mutationFn: async () => {
            if (!currentAdmin) throw new Error(t('admin_ai.tab.user_not_found'));

            const newAction = aiEnabled ? 'disabled_ai' : 'enabled_ai';
            await adminLogsApi.insertAiLog({
                user_id: currentAdmin.id,
                user_email: currentAdmin.email,
                log_type: 'system',
                system_action: newAction
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.aiLogs });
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
        isError,
        saving: toggleMutation.isPending, 
        toggleAi, 
        fetchData: refetch 
    };
};
