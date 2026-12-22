import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { returnPathFrom } from '../utils/returnPath';

/** Sends a signed-in visitor back to the page that required sign-in, or home. */
export default function useAuthRedirect() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const returnPath = returnPathFrom(useLocation().state);

  useEffect(() => {
    if (!isLoading && isAuthenticated) navigate(returnPath, { replace: true });
  }, [isAuthenticated, isLoading, navigate, returnPath]);

  return !isLoading;
}
