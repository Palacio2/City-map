import { useEffect, useRef, useState } from 'react';

const SHEET_CLOSE_MS = 400; // Matches the slide-down animation.

/** Keeps a bottom sheet mounted while its closing animation plays, then reports the close. */
export const useSheetTransition = (isOpen: boolean, onClose: () => void) => {
  const [isClosing, setIsClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOpen) setIsClosing(false);
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
    };
  }, [isOpen]);

  const close = () => {
    if (!isOpen || timer.current !== null) return;
    setIsClosing(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setIsClosing(false);
      onClose();
    }, SHEET_CLOSE_MS);
  };

  return { isVisible: isOpen || isClosing, isClosing, close };
};
