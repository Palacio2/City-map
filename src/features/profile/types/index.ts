import type { IconType } from 'react-icons';
import type { SubscriptionData } from '@/features/subscription/types';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string;
}

export interface ProfileEditPayload {
  full_name: string;
  phone?: string;
  /** Set only when the address changes. */
  email?: string;
}

export interface StatusMessage {
  type: 'success' | 'error' | '';
  text: string;
}

export interface BillingItem {
  id: string;
  plan_name?: string | null;
  invoice_number?: string | null;
  cancel_at?: string;
  created_at: string;
  amount: number;
  amount_minor: number;
  currency: string;
  payment_id?: string;
  status?: string;
}

export interface BillingHistoryResponse {
  subscriptions: BillingItem[];
  count: number;
  /** Some payments could not be read from Stripe. */
  incomplete: boolean;
}

export interface ProfileHeaderProps {
  readonly profile: UserProfile;
}

export interface QuickActionsProps {
  readonly onEditClick: () => void;
  readonly onChangePasswordClick: () => void;
  readonly onBillingClick?: () => void;
}

export interface SubscriptionCardProps {
  readonly subscription: SubscriptionData | null;
  readonly onManage: () => void;
  readonly onCancel?: (id: string) => void;
  readonly onResume?: (id: string) => void;
  readonly onPay?: (id: string) => void;
  readonly isCancelling: boolean;
  readonly error?: string | null;
}

export interface ProfileModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

export interface BillingTableProps {
  readonly history: BillingItem[];
}

export interface AvatarUploadProps {
  readonly uid: string | null;
  readonly url: string | null;
}

export interface CancelModalProps {
  readonly onClose: () => void;
  readonly onConfirm: () => void;
  readonly isProcessing: boolean;
  readonly error?: string | null;
}

export interface BillingHistorySectionProps {
  readonly history: BillingItem[];
  readonly totalCount: number;
  readonly currentPage: number;
  readonly totalPages: number;
  readonly onPageChange: (page: number) => void;
}

export type QuickActionProps = {
  readonly icon: IconType;
  readonly iconClass: string;
  readonly label: string;
} & ({ readonly to: string } | { readonly onClick: () => void });
