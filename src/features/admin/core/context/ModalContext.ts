import { createContext } from 'react';
import type { ModalContextType } from '../types/ui.types';

export const ModalContext = createContext<ModalContextType>({
    showConfirm: () => {},
    showAlert: () => {},
});

// Shim for imports of the old combined module.
export { useModals } from './useModals';
