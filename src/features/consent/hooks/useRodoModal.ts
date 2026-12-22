import { useState, useCallback } from 'react';
import { useBodyScrollLock } from '@/shared/hooks/useBodyScrollLock';

export const useRodoModal = (onAccept: () => Promise<void> | void) => {
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useBodyScrollLock(true);

  const handleAccept = useCallback(async () => {
    setIsProcessing(true);
    try {
      await onAccept();
    } catch (err) { console.error('Failed to accept consent:', err); } finally {
      setIsProcessing(false);
    }
  }, [onAccept]);

  return { isProcessing, handleAccept };
};