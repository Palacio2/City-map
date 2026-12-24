import { useState, useCallback } from 'react';

export const useRodoModal = (onAccept: () => Promise<void> | void) => {
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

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