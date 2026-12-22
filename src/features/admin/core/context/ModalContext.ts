import { createContext } from 'react';
import type { ModalContextType } from '../types/ui.types';

export const ModalContext = createContext<ModalContextType>({
    showConfirm: () => {},
    showAlert: () => {},
});
