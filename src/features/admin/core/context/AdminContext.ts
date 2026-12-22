import { createContext } from 'react';
import type { AdminContextType } from '../types/admin.types';

export const AdminContext = createContext<AdminContextType>({
    currentAdmin: null,
    loadingAdmin: true,
    adminLogout: () => {},
    adminLogin: () => {},
});

// Shim for imports of the old combined module.
export { useAdmin } from './useAdmin';
