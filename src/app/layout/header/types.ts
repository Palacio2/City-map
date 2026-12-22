import type { User } from '@supabase/supabase-js';

export interface HeaderNavProps {
  isAuthenticated: boolean;
  user: User | null;
  onLinkClick: () => void;
}

export interface HeaderDesktopProps {
  theme: string;
  toggleTheme: () => void;
  isAuthenticated: boolean;
  isPremium: boolean;
  canUseAi: boolean;
  handleAiClick: () => void;
  handleAuthClick: () => void;
}

export interface HeaderMobileProps extends HeaderDesktopProps {
  user: User | null;
  onClose: () => void;
}
