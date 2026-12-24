import { useState } from 'react';
import type { AdminUser } from '@/features/admin/core/types/admin.types';
import type { TranslateFn } from '@/shared/types/i18n.types';
import { useAdminAccess } from './useAdminAccess';
import { useGiftSubscription } from './useGiftSubscription';
import { useUserManagement } from './useUserManagement';
import { useUsersList } from './useUsersList';

export function useUsersManager(currentAdmin: AdminUser | null | undefined, t: TranslateFn) {
    const list = useUsersList();
    const { manageUser, ...management } = useUserManagement(t);
    const access = useAdminAccess(manageUser);
    const gift = useGiftSubscription(currentAdmin?.id, t);
    const [promoModalOpen, setPromoModalOpen] = useState(false);
    const [signupsOpen, setSignupsOpen] = useState(false);

    return { ...list, ...management, ...access, ...gift, promoModalOpen, setPromoModalOpen, signupsOpen, setSignupsOpen };
}
