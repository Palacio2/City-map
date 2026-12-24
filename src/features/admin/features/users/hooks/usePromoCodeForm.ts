import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useModals } from '@/features/admin/core/context/useModals';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { AdminUsersAPI } from '../types';
import { PROMO_CODES_KEY } from './usePromoCodesList';

export function usePromoCodeForm(adminUsersAPI: AdminUsersAPI, t: TranslateFn) {
    const { showAlert, showConfirm } = useModals();
    const queryClient = useQueryClient();
    const [code, setCode] = useState('');
    const [percentOff, setPercentOff] = useState(20);
    const [duration, setDuration] = useState('once');
    // A retry keeps its identity, so a lost response cannot create the code twice.
    const [requestId, setRequestId] = useState(() => crypto.randomUUID());
    const validCode = /^[A-Z0-9]{1,64}$/.test(code) && Number.isInteger(percentOff) && percentOff >= 1 && percentOff <= 100;

    const startNewRequest = () => setRequestId(crypto.randomUUID());
    const changeCode = (value: string) => { setCode(value.toUpperCase()); startNewRequest(); };
    const changePercentOff = (value: number) => { setPercentOff(value); startNewRequest(); };
    const changeDuration = (value: string) => { setDuration(value); startNewRequest(); };

    const createMutation = useAdminMutation({
        mutationFn: () => adminUsersAPI.manageFinance('create_promo', { code, percentOff, duration, requestId }),
        onSuccess: () => {
            changeCode('');
            queryClient.invalidateQueries({ queryKey: PROMO_CODES_KEY });
            showAlert(t('common.success'), t('admin_users.promo_modal.created'), 'success');
        }
    });

    const handleCreate = () => {
        if (!validCode) return;
        if (percentOff < 100 && duration !== 'forever') {
            createMutation.mutate();
            return;
        }
        showConfirm(
            t('admin_users.promo_modal.confirm_title'),
            t('admin_users.promo_modal.confirm_desc', { code, percent: percentOff, duration: t(`admin_users.promo_modal.${duration}`) }),
            () => createMutation.mutate(),
            { confirmVariant: 'warning' }
        );
    };

    return {
        code, percentOff, duration, validCode, isCreating: createMutation.isPending,
        changeCode, changePercentOff, changeDuration, handleCreate
    };
}
