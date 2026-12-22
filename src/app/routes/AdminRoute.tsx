import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/context/AuthContext';

const ADMIN_ROLES = ['admin', 'super_admin'];

export default function AdminRoute({ children }: { readonly children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;

  // Не редіректимо гостя на /login — AdminPanel покаже свій LoginTab
  if (isAuthenticated && !ADMIN_ROLES.includes(user?.app_metadata?.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
