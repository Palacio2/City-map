import { useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminFeedbackApi } from '../api/adminFeedbackApi';
import { useTranslation } from 'react-i18next';
import { useModals } from '@/features/admin/core/context/useModals';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';

export const useFeedback = (canDelete: boolean) => {
    const { t } = useTranslation('db');
    const { showConfirm, showAlert } = useModals();
    const queryClient = useQueryClient();
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    const { data: messages = [], isLoading: loading, isLoadingError: isError, refetch } = useQuery({
        queryKey: adminQueryKeys.feedbackMessages,
        queryFn: adminFeedbackApi.getMessages,
        // Refresh before the server's 15-minute attachment URLs expire.
        refetchInterval: 10 * 60 * 1000,
        refetchOnWindowFocus: 'always',
    });

    const deleteMutation = useAdminMutation({
        mutationFn: ({ id }: { id: string }) => adminFeedbackApi.deleteMessage(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.feedbackMessages });
            showAlert(t('common.success'), t('admin_feedback.tab.delete_success'), 'success');
        }
    });

    const statusMutation = useAdminMutation({
        mutationFn: ({ id, newStatus }: { id: string, newStatus: string }) => adminFeedbackApi.updateStatus(id, newStatus),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.feedbackMessages });
        }
    });

    const handleDelete = (id: string) => {
        if (!canDelete) return;
        showConfirm(
            t('admin_feedback.tab.delete_title'),
            t('admin_feedback.tab.confirm_delete'),
            () => deleteMutation.mutate({ id }),
            { confirmVariant: 'danger', confirmText: t('common.actions.delete') }
        );
    };

    const handleStatusChange = (id: string, newStatus: string) => statusMutation.mutate({ id, newStatus });

    const filteredMessages = useMemo(() => {
        const term = search.trim().toLowerCase();
        return messages.filter((msg) => {
            if (term && ![msg.message, msg.email, msg.name].some(text => text?.toLowerCase().includes(term))) return false;
            if (filter === 'all') return true;
            if (filter === 'contact') return msg.type === 'contact';
            if (filter === 'bug') return msg.type ? ['critical', 'data_error', 'ui_bug'].includes(msg.type) : false;
            if (filter === 'suggestion') return msg.type === 'suggestion';
            return true;
        });
    }, [messages, filter, search]);

    return {
        loading, isError, filter, setFilter, search, setSearch, filteredMessages,
        handleDelete, handleStatusChange, refetch
    };
};
