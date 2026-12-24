import { useCallback, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { fetchVerifiedSession, signOutUser, subscribeToAuthChanges } from '../api/authApi';
import { hasStoredSession } from '@/shared/api/authStorage';
import { prepareAccountStorage } from '../utils/accountStorage';

const AUTH_QUERY_KEY = ['authUser'];

/**
 * No session does not yet mean a sign-out: without a connection an expired token cannot be renewed.
 * While the token is still stored the private data waits for its owner; anybody else clears it.
 */
const syncAccountStorage = (userId: string | null) => {
  if (userId || !hasStoredSession()) prepareAccountStorage(userId);
};

export const useAuthSession = () => {
  const queryClient = useQueryClient();
  const [accountGeneration, setAccountGeneration] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async ({ signal }) => {
      try {
        const verified = await fetchVerifiedSession();
        if (!signal.aborted) syncAccountStorage(verified?.user.id ?? null);
        return verified;
      } catch (error) {
        if (!signal.aborted) syncAccountStorage(null);
        throw error;
      }
    },
    staleTime: Infinity,
  });
  const session = data ?? null;

  useEffect(() => subscribeToAuthChanges((event, nextSession) => {
    // Keep this callback synchronous; never await another Auth call inside it.
    void queryClient.cancelQueries({ queryKey: AUTH_QUERY_KEY, exact: true });
    const previous = queryClient.getQueryData<Session | null>(AUTH_QUERY_KEY);
    if ((previous?.user.id ?? null) !== (nextSession?.user.id ?? null)) {
      setAccountGeneration(generation => generation + 1);
    }
    if (event === 'SIGNED_OUT') prepareAccountStorage(null);
    else syncAccountStorage(nextSession?.user.id ?? null);
    queryClient.setQueryData(AUTH_QUERY_KEY, nextSession);
  }), [queryClient]);

  const signOut = useCallback(async (): Promise<void> => {
    const currentUserId = () => queryClient.getQueryData<Session | null>(AUTH_QUERY_KEY)?.user.id;
    const startingId = currentUserId();
    await signOutUser();
    const currentId = currentUserId();
    // Another account signed in while the request was running; leave it alone.
    if (currentId && currentId !== startingId) return;
    prepareAccountStorage(null);
    await queryClient.cancelQueries({ queryKey: AUTH_QUERY_KEY, exact: true });
    queryClient.setQueryData(AUTH_QUERY_KEY, null);
  }, [queryClient]);

  return {
    session,
    isLoading,
    signOut,
    // Changes on every account switch, so private state never outlives its owner.
    accountKey: `${session?.user.id ?? 'guest'}:${accountGeneration}`,
  };
};
