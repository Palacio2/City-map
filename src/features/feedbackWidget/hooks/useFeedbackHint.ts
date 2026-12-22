import { useEffect, useState } from 'react';

const STORAGE_KEY = 'feedback_hint_shown';
const HINT_DELAY_MS = 5000;

const wasHintShown = () => {
  try { return Boolean(sessionStorage.getItem(STORAGE_KEY)); }
  catch { return false; }
};

const rememberHint = () => {
  try { sessionStorage.setItem(STORAGE_KEY, 'true'); }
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
