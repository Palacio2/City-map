import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import AuditLogsTab from './AuditLogsTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'uk' }
  })
}));

vi.mock('../hooks/useAuditLogs', () => ({
  useAuditLogs: vi.fn()
}));

import { useAuditLogs } from '../hooks/useAuditLogs';

const mocked = (hook: unknown) => hook as Mock;

describe('AuditLogsTab', () => {
  const baseLogs = [
    { 
      id: '1', 
      admin_id: 'admin123', 
      action: 'admin_update', 
      target_table: 'users', 
      new_data: { role: 'admin' }, 
      created_at: '2023-01-01T00:00:00Z' 
    }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    mocked(useAuditLogs).mockReturnValue({
      logs: baseLogs,
      loading: false,
      adminName: (id: string) => ({ admin123: 'admin@test.com' })[id] ?? id,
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
    expect(screen.getByText('admin_update')).toBeInTheDocument();
  });

  it('should render loading state when loading', () => {
    mocked(useAuditLogs).mockReturnValue({
      logs: [],
      loading: true,
      adminName: (id: string) => id,
      fetchLogs: vi.fn(),
      selectedDate: '',
      setSelectedDate: vi.fn()
    });

    render(<AuditLogsTab />);
    
    expect(screen.getByText('admin_audit.tab.loading')).toBeInTheDocument();
  });

  it('should render empty state when no logs', () => {
    mocked(useAuditLogs).mockReturnValue({
      logs: [],
      loading: false,
      adminName: (id: string) => id,
      fetchLogs: vi.fn(),
      selectedDate: '',
      setSelectedDate: vi.fn()
    });

    render(<AuditLogsTab />);
    
    expect(screen.getByText('admin_audit.tab.empty')).toBeInTheDocument();
  });
});
