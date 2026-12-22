import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { subscribeToAuthChanges } from '../api/authApi';
import { takeReturnPath } from '../utils/returnPath';

const FALLBACK_REDIRECT_MS = 3000;

/** Supabase reports an expired or already used link in the query or in the hash. */
const linkFailed = () => ['search', 'hash'].some(part =>
  new URLSearchParams(window.location[part as 'search' | 'hash'].slice(1)).has('error'));

/** Leaves the callback page once Supabase has a session, or after a short wait if it never appears. */
export const useAuthCallback = () => {
  const navigate = useNavigate();
  const [hasFailed] = useState(linkFailed);

  useEffect(() => {
    if (hasFailed) return;
    let left = false;
    const leave = () => {
      if (left) return;
      left = true;
      navigate(takeReturnPath(), { replace: true });
    };
    const unsubscribe = subscribeToAuthChanges((event, session) => {
      if (event === 'SIGNED_IN' || session) leave();
    });
    const timer = setTimeout(leave, FALLBACK_REDIRECT_MS);

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [navigate, hasFailed]);

  return { hasFailed };
};
