import { useCallback } from 'react';
import { can, isSuperAdminRole, type Permission } from '@shared/permissions';
import { useAdmin } from '../context/useAdmin';

export type CanDo = (permission: Permission) => boolean;

/** What the signed-in admin may do. The rules are in shared/permissions.ts; the server checks them again. */
export const useActionGuard = () => {
    const { currentAdmin } = useAdmin();
    const role = currentAdmin?.role;
    const allowed = currentAdmin?.allowed_tabs;

    const canDo = useCallback<CanDo>(permission => can(role, allowed, permission), [role, allowed]);

    return { canDo, isSuperAdmin: isSuperAdminRole(role) };
};
