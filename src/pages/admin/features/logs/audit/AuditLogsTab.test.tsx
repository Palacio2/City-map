/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AuditLogsTab from './AuditLogsTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'uk' }
  })
}));

vi.mock('@admin/features/logs/audit/useAuditLogs', () => ({
  useAuditLogs: vi.fn()
}));

import { useAuditLogs } from '@admin/features/logs/audit/useAuditLogs';

describe('AuditLogsTab', () => {
  const baseLogs = [
    { 
      id: '1', 
      admin_id: 'admin123', 
      action: 'UPDATE', 
      target_table: 'users', 
      new_data: { role: 'admin' }, 
      created_at: '2023-01-01T00:00:00Z' 
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (useAuditLogs as any).mockReturnValue({
      logs: baseLogs,
      loading: false,
      adminMap: { 'admin123': 'admin@test.com' },
      fetchLogs: vi.fn(),
      selectedDate: '',
      setSelectedDate: vi.fn()
    });
  });

  it('should render audit logs correctly', () => {
    render(<AuditLogsTab />);
    
    // Check if the title is rendered
    expect(screen.getByText('admin_audit.tab.title')).toBeInTheDocument();
    
    // Check if log data is rendered
    expect(screen.getByText('admin@test.com')).toBeInTheDocument();
    expect(screen.getByText('users')).toBeInTheDocument();
    expect(screen.getByText('UPDATE')).toBeInTheDocument();
  });

  it('should render loading state when loading', () => {
    (useAuditLogs as any).mockReturnValue({
      logs: [],
      loading: true,
      adminMap: {},
      fetchLogs: vi.fn(),
      selectedDate: '',
      setSelectedDate: vi.fn()
    });

    render(<AuditLogsTab />);
    
    expect(screen.getByText('admin_audit.tab.loading')).toBeInTheDocument();
  });

  it('should render empty state when no logs', () => {
    (useAuditLogs as any).mockReturnValue({
      logs: [],
      loading: false,
      adminMap: {},
      fetchLogs: vi.fn(),
      selectedDate: '',
      setSelectedDate: vi.fn()
    });

    render(<AuditLogsTab />);
    
    expect(screen.getByText('admin_audit.tab.empty')).toBeInTheDocument();
  });
});


