import { useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ROUTES } from '@shared/routes';
import { useAuth } from '@/features/auth/context/useAuth';
import { consentApi } from '../api/consentApi';
import { SAFE_ROUTES } from '../config/safeRoutes';
import { readStoredConsent, storeConsent } from '../utils/consentStorage';
import type { UseUserConsentReturn } from '../types';

const consentKey = (userId: string | undefined) => ['consent', userId];

/** Every caller shares one request and one answer. */
export const useUserConsent = (): UseUserConsentReturn => {
  const { pathname } = useLocation();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading: authLoading, signOut } = useAuth();
  const userId = isAuthenticated ? user?.id : undefined;

  const { data, isPending } = useQuery({
    queryKey: consentKey(userId),
    queryFn: async () => {
      const accepted = await consentApi.checkConsentStatus(userId!);
      storeConsent(accepted);
      return accepted;
    },
    enabled: !authLoading && Boolean(userId),
    staleTime: Infinity,
  });

  const authReady = !authLoading && (!userId || !isPending);
  // Without an answer from the server the last one known to this browser is used.
  const hasConsent = data ?? readStoredConsent();

  const handleAcceptRodo = async () => {
    // Save first: a failed save must keep the dialog open and reach the caller's error message.
    if (userId) await consentApi.acceptConsent();
    storeConsent(true);
    if (userId) queryClient.setQueryData(consentKey(userId), true);
  };

  const handleDeclineRodo = async () => {
    // A failed sign-out also reaches the caller: the person would still be signed in.
    if (userId) await signOut();
    storeConsent(false);
    window.location.href = ROUTES.home;
  };

  return {
    showRodoModal: authReady && !hasConsent && !SAFE_ROUTES.includes(pathname),
    authReady,
    hasConsent,
    handleAcceptRodo,
    handleDeclineRodo
  };
};
