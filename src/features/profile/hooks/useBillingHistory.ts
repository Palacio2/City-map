import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { cancelUserSubscription, fetchUnpaidInvoiceUrl, fetchUserBillingHistory, resumeUserSubscription } from '../api/billingApi';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { mapSupabaseError } from '@/shared/utils/errorHandler';

const ITEMS_PER_PAGE = 5;

export const useBillingHistory = (enabled = true) => {
  const { t } = useTranslation('db');
  const queryClient = useQueryClient();
  const { subscription, updateSubscription } = useSubscription();

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState<string | null>(null);
  const [cancellationError, setCancellationError] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['billingHistory', currentPage],
    queryFn: ({ signal }) => fetchUserBillingHistory(currentPage, ITEMS_PER_PAGE, signal),
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
    enabled,
  });

  const cancelMutation = useMutation({
    mutationFn: async (id: string) => {
      const paid = subscription.paidSubscriptions?.find(item => item.id === id);
      if (!paid || paid.cancel_at) throw new Error('No cancellable paid subscription selected');
      await cancelUserSubscription(id);
    },
    onSuccess: async () => {
      await updateSubscription();
      queryClient.invalidateQueries({ queryKey: ['billingHistory'] });
      setShowCancelModal(false);
      setCancellationError(null);
    },
    onError: (error: unknown) => {
      setCancellationError(mapSupabaseError(error, t, t('billing.errors.cancel')));
    }
  });

  const failed = (error: unknown) => setCancellationError(mapSupabaseError(error, t, t('billing.errors.action')));
  const resumeMutation = useMutation({
    mutationFn: resumeUserSubscription,
    onMutate: () => setCancellationError(null),
    onSuccess: () => updateSubscription(),
    onError: failed,
  });
  const payMutation = useMutation({
    mutationFn: fetchUnpaidInvoiceUrl,
    onMutate: () => setCancellationError(null),
    onSuccess: url => window.location.assign(url),
    onError: failed,
  });

  const confirmCancellation = useCallback(() => {
    if (selectedSubscriptionId && !cancelMutation.isPending) cancelMutation.mutate(selectedSubscriptionId);
  }, [cancelMutation, selectedSubscriptionId]);

  const selectSubscriptionForCancellation = (id: string) => {
    setSelectedSubscriptionId(id);
    setCancellationError(null);
    setShowCancelModal(true);
  };

  const toggleModal = useCallback((show: boolean) => {
    setShowCancelModal(show);
    if (!show) { setCancellationError(null); setSelectedSubscriptionId(null); }
  }, []);

  const totalCount = data?.count || 0;

  return {
    history: data?.subscriptions || [],
    totalCount,
    isIncomplete: data?.incomplete ?? false,
    totalPages: Math.ceil(totalCount / ITEMS_PER_PAGE),
    isLoading,
    isError,
    retry: () => { void refetch(); },
    currentPage,
    setPage: setCurrentPage,
    showCancelModal,
    toggleModal,
    confirmCancellation,
    selectSubscriptionForCancellation,
    resumeSubscription: (id: string) => resumeMutation.mutate(id),
    payInvoice: (id: string) => payMutation.mutate(id),
    isCancelling: cancelMutation.isPending || resumeMutation.isPending || payMutation.isPending,
    cancellationError,
    subscription
  };
};
