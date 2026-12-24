import { useMemo, type ReactNode } from 'react';
import PageLoader from '@/shared/ui/PageLoader';
import { useAccountLanguage } from '../hooks/useAccountLanguage';
import { useAuthSession } from '../hooks/useAuthSession';
import type { AuthContextType } from '../types';
import { AccountQueryProvider } from './AccountQueryProvider';
import { AuthContext } from './AuthContext';

export const AuthProvider = ({ children }: { readonly children: ReactNode }) => {
  const { session, isLoading, signOut, accountKey } = useAuthSession();

  useAccountLanguage(session?.user ?? null);

  const value = useMemo<AuthContextType>(() => ({
    session,
    user: session?.user ?? null,
    isAuthenticated: !!session,
    isLoading,
    signOut
  }), [session, isLoading, signOut]);

  return (
    <AuthContext.Provider value={value}>
      {isLoading ? <PageLoader /> : <AccountQueryProvider key={accountKey}>{children}</AccountQueryProvider>}
    </AuthContext.Provider>
  );
};
