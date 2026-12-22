import { useState } from 'react';
import { useModals } from '@/features/admin/core/context/ModalContext';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { adminTranslationsApi } from '../api/adminTranslationsApi';

export function useDeploy(t: TranslateFn) {
    const { showAlert } = useModals();
    const [isDeploying, setIsDeploying] = useState(false);

    const deploy = async () => {
        setIsDeploying(true);
        try {
            await adminTranslationsApi.deploy();
            showAlert(t('common.success', 'Успіх'), t('admin_dashboard.deploy.success', 'Зміни успішно відправлені на публікацію! Сайт оновиться через декілька хвилин.'), 'success');
        } catch (err) {
            showAlert(t('common.error', 'Помилка'), err instanceof Error ? err.message : t('admin_dashboard.deploy.error', 'Помилка при спробі публікації.'), 'error');
        } finally {
            setIsDeploying(false);
        }
    };

    return { isDeploying, deploy };
}
