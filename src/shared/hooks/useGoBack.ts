import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** One step back; on a page opened by a direct link there is no such step, so it leads to `fallback`. */
export function useGoBack(fallback: string) {
  const navigate = useNavigate();
  const { key } = useLocation();
  return useCallback(() => {
    if (key === 'default') navigate(fallback, { replace: true });
    else navigate(-1);
  }, [key, navigate, fallback]);
}
