import { useEffect } from 'react';

// Overlays can close in any order, so the page unlocks only after the last one.
let activeLocks = 0;
let originalOverflow = '';

export const useBodyScrollLock = (isLocked: boolean): void => {
  useEffect(() => {
    if (!isLocked) return;
    if (activeLocks === 0) {
      originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    activeLocks++;
    return () => {
      activeLocks--;
      if (activeLocks === 0) document.body.style.overflow = originalOverflow;
    };
  }, [isLocked]);
};
