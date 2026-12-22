import type { InputHTMLAttributes } from 'react';
import type { IconType } from 'react-icons';
import type { Session, User } from '@supabase/supabase-js';

export interface AuthContextType {
  session: Session | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signOut: () => Promise<void>;
}

export interface LocationState {
  email?: string;
}

export interface AuthInputProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  readonly icon: IconType;
  readonly error?: string;
  readonly blockType?: 'auth' | 'name';
}

export interface SocialLoginButtonProps {
  readonly provider: 'google';
  readonly onClick: (provider: 'google') => void;
  readonly disabled?: boolean;
  readonly text: string;
}
