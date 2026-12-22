import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { ROUTES } from '@shared/routes';
import { useAuth } from '@/features/auth/context/useAuth';

export default function PrivateRoute({ children }: { readonly children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />;
  }

  return <>{children}</>;
}