import type { Permission } from '@shared/permissions';
import type { Dispatch, SetStateAction } from 'react';
import type { TranslateFn } from '@/shared/types/i18n.types';
import type { AdminUsersAPI, CityData, SelectedAccount } from './index';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    t: TranslateFn;
}

export interface AdminTabsModalProps extends ModalProps {
    selectedAdmin: SelectedAccount | null;
    adminTabs: Permission[];
    toggleTabSelection: (key: Permission) => void;
    saveTabAssignments: () => void;
    processingId: string | null;
}

export interface CityAssignmentModalProps extends ModalProps {
    selectedAdmin: SelectedAccount | null;
    availableCities: CityData[];
    citiesFailed: boolean;
    adminCities: string[];
    toggleCitySelection: (id: string) => void;
    setAdminCities: Dispatch<SetStateAction<string[]>>;
    saveCityAssignments: () => void;
    processingId: string | null;
}

export interface GiftSubscriptionModalProps extends ModalProps {
    selectedUser: SelectedAccount | null;
    onGrant: (userId: string, planName: string, days: number) => Promise<unknown>;
    onRevoke?: (userId: string) => Promise<unknown>;
}

export interface PromoCodesModalProps extends ModalProps {
    adminUsersAPI: AdminUsersAPI;
}
