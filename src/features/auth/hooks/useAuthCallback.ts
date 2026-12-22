import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { subscribeToAuthChanges } from '../api/authApi';

const FALLBACK_REDIRECT_MS = 3000;

/** Leaves the callback page once Supabase has a session, or after a short wait if it never appears. */
export const useAuthCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const goHome = () => navigate('/', { replace: true });
    const unsubscribe = subscribeToAuthChanges((event, session) => {
      if (event === 'SIGNED_IN' || session) goHome();
    });
    const timer = setTimeout(goHome, FALLBACK_REDIRECT_MS);

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [navigate]);
};
