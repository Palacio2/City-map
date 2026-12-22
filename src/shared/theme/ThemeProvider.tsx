import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeContext, type Theme, type ThemeContextType } from './ThemeContext';
import { STORAGE_KEYS } from '@/shared/config/constants';

// Storage access throws when the browser blocks site data; the theme then lives in memory.
const readStoredTheme = (): Theme => {
  try { return localStorage.getItem(STORAGE_KEYS.THEME) === 'dark' ? 'dark' : 'light'; }
  catch { return 'light'; }
};

const storeTheme = (theme: Theme) => {
  try { localStorage.setItem(STORAGE_KEYS.THEME, theme); }
  catch { /* Keep the in-memory theme. */ }
};

export const ThemeProvider = ({ children }: { readonly children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(readStoredTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    storeTheme(theme);
  }, [theme]);

  const contextValue = useMemo<ThemeContextType>(() => ({
    theme,
    toggleTheme: () => setTheme(prev => (prev === 'light' ? 'dark' : 'light')),
  }), [theme]);

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};
