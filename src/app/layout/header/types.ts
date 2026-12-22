import type { User } from '@supabase/supabase-js';

export interface HeaderNavProps {
  isAuthenticated: boolean;
  user: User | null;
  onLinkClick: () => void;
}

export interface HeaderActionsProps {
  theme: string;
  toggleTheme: () => void;
  isAuthenticated: boolean;
  isPremium: boolean;
  canUseAi: boolean;
  handleAiClick: () => void;
  isMobile?: boolean;
  onAction?: () => void;
}

export interface HeaderDesktopProps extends Omit<HeaderActionsProps, 'isMobile' | 'onAction'> {
  handleAuthClick: () => void;
}

export interface HeaderMobileProps extends HeaderDesktopProps {
  user: User | null;
  onClose: () => void;
}
