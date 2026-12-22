import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { adminQueryKeys } from '@/features/admin/core/api/adminQueryKeys';
import { useModals } from '@/features/admin/core/context/ModalContext';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { adminUsersAPI } from '../api/adminUsersAPI';
import type { SelectedAccount } from '../types';
import { createGiftCommands } from '../utils/giftCommands';

export function useGiftSubscription(actorId: string | undefined, t: TranslateFn) {
    const { showAlert } = useModals();
    const queryClient = useQueryClient();
    const giftCommand = useMemo(() => createGiftCommands(actorId,
        (action, payload) => adminUsersAPI.manageFinance(action, payload)), [actorId]);
    const [giftModalOpen, setGiftModalOpen] = useState(false);
    const [selectedUserForGift, setSelectedUserForGift] = useState<SelectedAccount | null>(null);

    const openGiftModal = (user: SelectedAccount) => {
        setSelectedUserForGift(user);
        setGiftModalOpen(true);
    };

    const grantMutation = useAdminMutation({
        mutationFn: ({ userId, planName, days }: { userId: string; planName: string; days: number }) => giftCommand('grant_subscription', userId, planName, days),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.users });
            setGiftModalOpen(false);
            showAlert(t('common.success'), t('admin_users.confirm.grant_success'), 'success');
        }
    });

    const revokeMutation = useAdminMutation({
        mutationFn: (userId: string) => giftCommand('revoke_gift', userId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: adminQueryKeys.users });
            showAlert(t('common.success'), t('admin_users.confirm.revoke_gift_success', { defaultValue: 'Подарунковий доступ відкликано. Оплачені підписки не змінено.' }), 'success');
        }
    });

    return {
        giftModalOpen, setGiftModalOpen, selectedUserForGift, openGiftModal,
        handleGrantSubscription: (userId: string, planName: string, days: number) => grantMutation.mutateAsync({ userId, planName, days }),
        handleRevokeSubscription: (userId: string) => revokeMutation.mutateAsync(userId)
    };
}
