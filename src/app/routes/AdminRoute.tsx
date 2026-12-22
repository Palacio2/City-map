import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ROUTES } from '@shared/routes';
import { isAdminRole } from '@shared/permissions';
import { useAuth } from '@/features/auth/context/useAuth';

export default function AdminRoute({ children }: { readonly children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  // Не редіректимо гостя на /login — AdminPanel покаже свій LoginTab
  if (isAuthenticated && !isAdminRole(user?.app_metadata?.role)) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return <>{children}</>;
}
