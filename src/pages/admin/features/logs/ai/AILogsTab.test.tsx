/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AiLogsTab from './AiLogsTab';

const mockToggleAi = vi.fn();
const mockFetchData = vi.fn();

vi.mock('@admin/core/context/AdminContext', () => ({
  useAdmin: vi.fn()
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'uk' }
  })
}));

vi.mock('@admin/core/context/useActionGuard', () => ({
  useActionGuard: vi.fn()
}));

vi.mock('@admin/features/logs/ai/useAiLogs', () => ({
  useAiLogs: vi.fn()
}));

import { useAdmin } from '@admin/core/context/AdminContext';
import { useActionGuard } from '@admin/core/context/useActionGuard';
import { useAiLogs } from '@admin/features/logs/ai/useAiLogs';

describe('AILogsTab Access Control', () => {
  const baseLogs = [
    { id: '1', log_type: 'system', user_email: 'test@test.com', system_action: 'enabled_ai', created_at: '2023-01-01T00:00:00Z' }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (useAiLogs as any).mockReturnValue({
      aiEnabled: true,
      logs: baseLogs,
      loading: false,
      saving: false,
      toggleAi: mockToggleAi,
      fetchData: mockFetchData
    });
  });

  it('should render power off button for user with ai.toggle permission', () => {
    (useAdmin as any).mockReturnValue({
      currentAdmin: { role: 'admin', allowed_tabs: ['ai', 'ai.toggle'] }
    });
    (useActionGuard as any).mockReturnValue({
      canDo: (action: string) => action === 'ai.toggle'
    });

    render(<AiLogsTab />);
    
    // The power button should be visible
    expect(screen.getByText('admin_ai.tab.turn_off')).toBeInTheDocument();
  });

  it('should not render power off button for user without ai.toggle permission', () => {
    (useAdmin as any).mockReturnValue({
      currentAdmin: { role: 'admin', allowed_tabs: ['ai'] }
    });
    (useActionGuard as any).mockReturnValue({
      canDo: () => false
    });

    render(<AiLogsTab />);
    
    // The power button should NOT be visible
    expect(screen.queryByText('admin_ai.tab.turn_off')).not.toBeInTheDocument();
  });

  it('should render logs correctly', () => {
    (useAdmin as any).mockReturnValue({
      currentAdmin: { role: 'super_admin', allowed_tabs: ['ai'] }
    });
    (useActionGuard as any).mockReturnValue({
      canDo: () => true
    });

    render(<AiLogsTab />);
    
    expect(screen.getByText('test@test.com')).toBeInTheDocument();
    expect(screen.getByText('admin_ai.tab.type_system')).toBeInTheDocument();
  });
});


