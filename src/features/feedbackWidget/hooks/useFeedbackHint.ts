import { useEffect, useState } from 'react';
import { STORAGE_KEYS } from '@/shared/config/constants';

const HINT_DELAY_MS = 5000;

const wasHintShown = () => {
  try { return Boolean(sessionStorage.getItem(STORAGE_KEYS.FEEDBACK_HINT)); }
  catch { return false; }
};

const rememberHint = () => {
  try { sessionStorage.setItem(STORAGE_KEYS.FEEDBACK_HINT, 'true'); }
  catch { /* Storage is unavailable; the hint may appear again after a reload. */ }
};

/** Shows the hint once per browser session. */
export const useFeedbackHint = (isBlocked: boolean) => {
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    if (isBlocked || wasHintShown()) return;
    const timer = setTimeout(() => {
      setShowHint(true);
      rememberHint();
    }, HINT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isBlocked]);

  return { showHint, setShowHint };
};
