import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { useModals } from '@/features/admin/core/context/ModalContext';
import { useAdminMutation } from '@/features/admin/core/hooks/useAdminMutation';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { AdminUsersAPI, PromoCodesPage } from '../types';

export const PROMO_CODES_KEY = ['promoCodes'];

export function usePromoCodesList(adminUsersAPI: AdminUsersAPI, enabled: boolean, t: TranslateFn) {
    const { showAlert, showConfirm } = useModals();
    const queryClient = useQueryClient();

    const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useInfiniteQuery({
        queryKey: PROMO_CODES_KEY,
        initialPageParam: undefined as string | undefined,
        queryFn: async ({ pageParam }) =>
            await adminUsersAPI.manageFinance('list_promos', pageParam ? { cursor: pageParam } : {}) as unknown as PromoCodesPage,
        getNextPageParam: page => page.nextCursor ?? undefined,
        enabled
    });

    const deleteMutation = useAdminMutation({
        mutationFn: (promoId: string) => adminUsersAPI.manageFinance('delete_promo', { id: promoId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: PROMO_CODES_KEY });
            showAlert(t('common.success'), t('admin_users.promo_modal.deleted'), 'success');
        }
    });

    const handleDelete = (promoId: string, codeName: string) => {
        showConfirm(
            t('admin_users.promo_modal.delete_title'),
            t('admin_users.promo_modal.delete_confirm', { code: codeName }),
            () => {
                deleteMutation.mutate(promoId);
            },
            { confirmText: t('admin_users.promo_modal.delete_btn'), confirmVariant: 'danger' }
        );
    };

    return {
        codes: data?.pages.flatMap(page => page.codes) ?? [],
        isLoading, isError, hasNextPage, isFetchingNextPage,
        isDeleting: deleteMutation.isPending,
        loadMore: () => void fetchNextPage(),
        retry: () => void refetch(),
        handleDelete
    };
}
