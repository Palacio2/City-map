import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import LoginTab from './LoginTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  })
}));

vi.mock('../hooks/useAdminAuth', () => ({
  useAdminAuth: vi.fn()
}));

import { useAdminAuth } from '../hooks/useAdminAuth';

describe('LoginTab', () => {
  const mockHandleLoginSubmit = vi.fn();
  const mockHandleMfaSubmit = vi.fn();
  const mockHandleRestart = vi.fn();
  const mockSetEmail = vi.fn();
  const mockSetPassword = vi.fn();
  const mockSetMfaCode = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const setupMock = (step: 'credentials' | 'mfa_setup' | 'mfa_verify', error: string | null = null) => {
    vi.mocked(useAdminAuth).mockReturnValue({
      step,
      email: 'test@example.com',
      setEmail: mockSetEmail,
      password: 'password123',
      setPassword: mockSetPassword,
      mfaCode: '',
      setMfaCode: mockSetMfaCode,
      secret: null, qrCodeUrl: step === 'mfa_setup' ? 'otpauth://totp/...' : null,
      loading: false,
      error,
      handleLoginSubmit: mockHandleLoginSubmit,
      handleMfaSubmit: mockHandleMfaSubmit,
      handleRestart: mockHandleRestart
    });
  };

  it('should render credentials form initially', () => {
    setupMock('credentials');
    render(<LoginTab />, { wrapper: MemoryRouter });
    
    expect(screen.getByText('admin_panel.login.title')).toBeInTheDocument();
    
    // Check for email and password inputs
    expect(screen.getByPlaceholderText('admin@kvartals.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••')).toBeInTheDocument();
  });

  it('should render error message if present', () => {
    setupMock('credentials', 'Invalid credentials');
    render(<LoginTab />, { wrapper: MemoryRouter });
    
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });

  it('should render mfa setup form when step is mfa_setup', () => {
    setupMock('mfa_setup');
    render(<LoginTab />, { wrapper: MemoryRouter });
    
    expect(screen.getByText('admin_panel.login.scan_qr')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('000 000')).toBeInTheDocument();
  });

  it('should render mfa verify form when step is mfa_verify', () => {
    setupMock('mfa_verify');
    render(<LoginTab />, { wrapper: MemoryRouter });
    
    expect(screen.getByText('admin_panel.login.two_factor')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('000 000')).toBeInTheDocument();
  });
});
