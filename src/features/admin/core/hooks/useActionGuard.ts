import { useCallback } from 'react';
import { useAdmin } from '../context/AdminContext';

export const useActionGuard = () => {
    const { currentAdmin } = useAdmin();

    const isSuperAdmin = currentAdmin?.role === 'super_admin';

    const canDo = useCallback((action: string) => {
        if (!currentAdmin) return false;
        if (isSuperAdmin) return true;
        return currentAdmin.allowed_tabs?.includes(action) || false;
    }, [currentAdmin, isSuperAdmin]);

    return { canDo, isSuperAdmin };
};
