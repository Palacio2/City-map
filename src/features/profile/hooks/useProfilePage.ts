import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';
import { useAuth } from '@/features/auth/context/useAuth';
import { useSubscription } from '@/features/subscription/context/useSubscription';
import { mapSupabaseError } from '@/shared/utils/errorHandler';
import { useProfile } from './useProfile';

type ProfileModal = 'edit' | 'password' | 'billing';

export const useProfilePage = () => {
  const { t } = useTranslation('db');
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { subscription } = useSubscription();
  const { profile, isLoading, isFetching, refetch } = useProfile();
  const [activeModal, setActiveModal] = useState<ProfileModal | null>(null);
  const [openedModals, setOpenedModals] = useState<readonly ProfileModal[]>([]);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  const openModal = (modal: ProfileModal) => {
    setOpenedModals(opened => opened.includes(modal) ? opened : [...opened, modal]);
    setActiveModal(modal);
  };

  const handleSignOut = async () => {
    setSignOutError(null);
    try {
      await signOut();
    } catch (error) {
      setSignOutError(mapSupabaseError(error, t));
      return;
    }
    navigate(ROUTES.login, { replace: true });
  };

  return {
    profile,
    isLoading,
    isRetrying: isFetching,
    retry: () => { void refetch(); },
    subscription,
    activeModal,
    // A lazy modal loads on first use and then stays mounted for its closing animation.
    hasOpened: (modal: ProfileModal) => openedModals.includes(modal),
    openModal,
    closeModal: () => setActiveModal(null),
    manageSubscription: () => subscription.paidSubscriptions?.length ? openModal('billing') : navigate(ROUTES.subscription),
    handleSignOut,
    signOutError,
  };
};
