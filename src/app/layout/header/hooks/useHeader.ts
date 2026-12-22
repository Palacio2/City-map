import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useSubscription } from '@/features/subscription/context/SubscriptionContext';
import { useUserConsent } from '@/features/consent/hooks/useUserConsent';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';
import { useTheme } from '@/shared/theme/useTheme';

export const useHeader = () => {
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
      await signOut();
      navigate('/');
    } else {
      navigate('/login');
    }
    setIsMenuOpen(false);
  }, [isAuthenticated, signOut, navigate]);

  return {
    theme, toggleTheme, isAuthenticated, user, isLoading, isPremium,
    canUseAi: isAuthenticated && isRealtor && hasConsent,
    isMenuOpen, openMenu, closeMenu, handleAuthClick
  };
};
