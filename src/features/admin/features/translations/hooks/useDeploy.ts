import { useState } from 'react';
import { useModals } from '@/features/admin/core/context/useModals';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { adminTranslationsApi } from '../api/adminTranslationsApi';

export function useDeploy(t: TranslateFn) {
    const { showAlert } = useModals();
    const [isDeploying, setIsDeploying] = useState(false);

    const deploy = async () => {
        setIsDeploying(true);
        try {
            await adminTranslationsApi.deploy();
            showAlert(t('common.success'), t('admin_dashboard.deploy.success'), 'success');
        } catch (err) {
            // A request that got no answer from the application: the parser server, which starts the release, is off.
            const isServerOff = err instanceof TypeError || err instanceof SyntaxError
                || (err instanceof Error && /^HTTP Error (404|405|5\d\d)$/.test(err.message));
            showAlert(t('common.error'), t(isServerOff ? 'admin_dashboard.deploy.unavailable' : 'admin_dashboard.deploy.error'), 'error');
        } finally {
            setIsDeploying(false);
        }
    };

    return { isDeploying, deploy };
}
