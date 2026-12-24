import { createContext } from 'react';
import type { AdminContextType } from '../types/admin.types';

export const AdminContext = createContext<AdminContextType>({
    currentAdmin: null,
    loadingAdmin: true,
    adminFailed: false,
    reloadAdmin: () => {},
    adminLogout: () => {},
    adminLogin: () => {},
});
