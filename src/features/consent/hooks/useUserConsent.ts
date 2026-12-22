import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import { useAuth } from '@/features/auth/context/useAuth';
import { consentApi } from '../api/consentApi';
import { SAFE_ROUTES } from '../config/safeRoutes';
import { readStoredConsent, storeConsent } from '../utils/consentStorage';
import type { UseUserConsentReturn } from '../types';

export const useUserConsent = (): UseUserConsentReturn => {
  const location = useLocation();
  const { user, isAuthenticated, isLoading: authLoading, signOut } = useAuth();

  const [hasConsent, setHasConsent] = useState<boolean>(readStoredConsent);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const isSafeRoute = SAFE_ROUTES.includes(location.pathname);

  useEffect(() => {
    if (authLoading) return;
    // A newer user object starts its own check; the superseded one must not report.
    let current = true;

    const runCheck = async () => {
      if (isAuthenticated && user) {
        try {
          const accepted = await consentApi.checkConsentStatus();
          if (!current) return;
          setHasConsent(accepted);
          storeConsent(accepted);
          if (!accepted && user.user_metadata?.rodo_accepted) {
            await consentApi.syncConsentMetadata(false);
          }
        } catch {
          if (current) setHasConsent(!!user.user_metadata?.rodo_accepted || readStoredConsent());
        }
      } else {
        setHasConsent(readStoredConsent());
      }

      if (current) setAuthReady(true);
    };

    void runCheck();

    return () => {
      current = false;
    };
  }, [isAuthenticated, user, authLoading]);

  const handleAcceptRodo = async () => {
    // Save first: a failed save must keep the dialog open and reach the caller's error message.
    if (isAuthenticated && user) await consentApi.acceptConsent();
    storeConsent(true);
    setHasConsent(true);
    if (isAuthenticated && user) {
      try {
        await consentApi.syncConsentMetadata(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleDeclineRodo = async () => {
    storeConsent(false);
    if (isAuthenticated) {
      await signOut();
    }
    setHasConsent(false);
    window.location.href = ROUTES.home;
  };

  return {
    showRodoModal: authReady && !hasConsent && !isSafeRoute,
    authReady,
    hasConsent,
    handleAcceptRodo,
    handleDeclineRodo
  };
};
