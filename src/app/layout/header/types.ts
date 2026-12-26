import type { User } from '@supabase/supabase-js';

export interface HeaderNavProps {
  user: User | null;
}

export interface HeaderActionsProps {
  theme: string;
  toggleTheme: () => void;
  isAuthenticated: boolean;
  isPremium: boolean;
  canUseAi: boolean;
  handleAiClick: () => void;
}

export interface HeaderDesktopProps extends HeaderActionsProps {
  handleAuthClick: () => void;
}

export interface HeaderMobileProps extends Omit<HeaderDesktopProps, 'isAuthenticated'> {
  user: User | null;
  onClose: () => void;
}
