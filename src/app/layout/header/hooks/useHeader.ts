import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';
import { useAuth } from '@/features/auth/context/useAuth';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { useUserConsent } from '@/features/consent/hooks/useUserConsent';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { useTheme } from '@/shared/theme/useTheme';

export const useHeader = () => {
  const { t } = useTranslation('db');
  const location = useLocation();
  const navigate = useNavigate();
  const { isPremium, isRealtor } = useSubscription();
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, user, isLoading, signOut } = useAuth();
  const { hasConsent } = useUserConsent();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useBodyScrollLock(isMenuOpen);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const openMenu = useCallback(() => setIsMenuOpen(true), []);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  const handleAuthClick = useCallback(async () => {
    if (isAuthenticated) {
      try {
        await signOut();
      } catch {
        // Still signed in: leaving silently would look like a finished sign-out.
        alert(t('auth.errors.generic'));
        return;
      }
      navigate(ROUTES.home);
    } else {
      navigate(ROUTES.login);
    }
    setIsMenuOpen(false);
  }, [isAuthenticated, signOut, navigate, t]);

  return {
    theme, toggleTheme, isAuthenticated, user, isLoading, isPremium,
    canUseAi: isAuthenticated && isRealtor && hasConsent,
    isMenuOpen, openMenu, closeMenu, handleAuthClick
  };
};
