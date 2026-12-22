import { useCallback, useEffect, useRef } from 'react';

const SUCCESS_VISIBLE_MS = 1500;

/** Runs an action shortly after a success message; closing the sheet first cancels it. */
export const useSuccessTimer = (isOpen: boolean) => {
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!isOpen) clearTimeout(timer.current);
    return () => clearTimeout(timer.current);
  }, [isOpen]);

  return useCallback((action: () => void) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(action, SUCCESS_VISIBLE_MS);
  }, []);
};
