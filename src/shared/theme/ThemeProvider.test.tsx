import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from './useTheme';

function Toggle() {
  const { theme, toggleTheme } = useTheme();
  return <button onClick={toggleTheme}>{theme}</button>;
}
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

it('renders and toggles when the browser blocks storage', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('denied', 'SecurityError'); });
  render(<ThemeProvider><Toggle /></ThemeProvider>);
  fireEvent.click(screen.getByText('light'));
  expect(screen.getByText('dark')).toBeInTheDocument();
  expect(document.documentElement).toHaveClass('dark');
});

it('restores the saved theme and ignores unknown values', () => {
  localStorage.setItem('theme', 'dark');
  const view = render(<ThemeProvider><Toggle /></ThemeProvider>);
  expect(screen.getByText('dark')).toBeInTheDocument();
  view.unmount();
  localStorage.setItem('theme', 'sepia');
  render(<ThemeProvider><Toggle /></ThemeProvider>);
  expect(screen.getByText('light')).toBeInTheDocument();
});
