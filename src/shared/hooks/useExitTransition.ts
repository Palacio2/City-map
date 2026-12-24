import { useEffect, useState } from 'react';

/** Keeps a closed window mounted for `duration` ms, so that its closing animation can play. */
export const useExitTransition = (isOpen: boolean, duration = 400) => {
  const [isMounted, setIsMounted] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setIsMounted(true);
      return;
    }
    const timer = setTimeout(() => setIsMounted(false), duration);
    return () => clearTimeout(timer);
  }, [isOpen, duration]);

  return { isVisible: isOpen || isMounted, isClosing: !isOpen && isMounted };
};
