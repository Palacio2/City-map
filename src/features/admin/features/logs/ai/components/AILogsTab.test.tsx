import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import AiLogsTab from './AiLogsTab';

const mockToggleAi = vi.fn();
const mockFetchData = vi.fn();

vi.mock('@/features/admin/core/context/useAdmin', () => ({
  useAdmin: vi.fn()
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'uk' }
  })
}));

vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({
  useActionGuard: vi.fn()
}));

vi.mock('../hooks/useAiLogs', () => ({
  useAiLogs: vi.fn()
}));

import { useAdmin } from '@/features/admin/core/context/useAdmin';
import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useAiLogs } from '../hooks/useAiLogs';

const mocked = (hook: unknown) => hook as Mock;

describe('AILogsTab Access Control', () => {
  const baseLogs = [
    { id: '1', log_type: 'system', user_email: 'test@test.com', system_action: 'enabled_ai', created_at: '2023-01-01T00:00:00Z' }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    mocked(useAiLogs).mockReturnValue({
      aiEnabled: true,
      logs: baseLogs,
      loading: false,
      saving: false,
      toggleAi: mockToggleAi,
      fetchData: mockFetchData
    });
  });

  it('should render power off button for user with ai.toggle permission', () => {
    mocked(useAdmin).mockReturnValue({
      currentAdmin: { role: 'admin', allowed_tabs: ['ai', 'ai.toggle'] }
    });
    mocked(useActionGuard).mockReturnValue({
      canDo: (action: string) => action === 'ai.toggle'
    });

    render(<AiLogsTab />);
    
    // The power button should be visible
    expect(screen.getByText('admin_ai.tab.turn_off')).toBeInTheDocument();
  });

  it('should not render power off button for user without ai.toggle permission', () => {
    mocked(useAdmin).mockReturnValue({
      currentAdmin: { role: 'admin', allowed_tabs: ['ai'] }
    });
    mocked(useActionGuard).mockReturnValue({
      canDo: () => false
    });

    render(<AiLogsTab />);
    
    // The power button should NOT be visible
    expect(screen.queryByText('admin_ai.tab.turn_off')).not.toBeInTheDocument();
  });

  it('should render logs correctly', () => {
    mocked(useAdmin).mockReturnValue({
      currentAdmin: { role: 'super_admin', allowed_tabs: ['ai'] }
    });
    mocked(useActionGuard).mockReturnValue({
      canDo: () => true
    });

    render(<AiLogsTab />);
    
    expect(screen.getByText('test@test.com')).toBeInTheDocument();
    expect(screen.getByText('admin_ai.tab.type_system')).toBeInTheDocument();
  });

  it('does not claim that AI is active when the status could not be loaded', () => {
    mocked(useActionGuard).mockReturnValue({ canDo: () => true });
    mocked(useAiLogs).mockReturnValue({ aiEnabled: true, logs: [], loading: false, isError: true, saving: false });

    render(<AiLogsTab />);

    expect(screen.getByText('common.error')).toBeInTheDocument();
    expect(screen.queryByText('admin_ai.tab.status_active')).not.toBeInTheDocument();
    expect(screen.getByText('admin_ai.tab.turn_off').closest('button')).toBeDisabled();
  });
});
