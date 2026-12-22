import { createContext } from 'react';
import type { AuthContextType } from '../types';

export const AuthContext = createContext<AuthContextType | null>(null);

// Temporary shim for importers of the old single-file module.
export { AuthProvider } from './AuthProvider';
export { useAuth } from './useAuth';
