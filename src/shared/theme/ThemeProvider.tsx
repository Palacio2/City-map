import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeContext, type Theme, type ThemeContextType } from './ThemeContext';

const STORAGE_KEY = 'theme';

// Storage access throws when the browser blocks site data; the theme then lives in memory.
const readStoredTheme = (): Theme => {
  try { return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'; }
  catch { return 'light'; }
};

const storeTheme = (theme: Theme) => {
  try { localStorage.setItem(STORAGE_KEY, theme); }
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
