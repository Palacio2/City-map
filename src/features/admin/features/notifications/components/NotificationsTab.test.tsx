import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import NotificationsTab from './NotificationsTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'uk' },
  })
}));

vi.mock('@/features/admin/core/hooks/useActionGuard', () => ({
  useActionGuard: vi.fn()
}));

vi.mock('../hooks/useNotifications', () => ({
  useNotifications: vi.fn()
}));

import { useActionGuard } from '@/features/admin/core/hooks/useActionGuard';
import { useNotifications } from '../hooks/useNotifications';

describe('NotificationsTab Access Control', () => {
  const mockCreateNotification = vi.fn();
  const mockToggleStatus = vi.fn();
  const mockDeleteNotification = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useNotifications).mockReturnValue({
      notifications: [
        { id: '1', message: 'Test message', type: 'info', is_active: true, created_at: new Date().toISOString() }
      ],
      loading: false,
      isError: false,
      newMessage: '',
      setNewMessage: vi.fn(),
      newType: 'info',
      setNewType: vi.fn(),
      handleCreate: mockCreateNotification,
      creating: false,
      toggleStatus: mockToggleStatus,
      deleteNotification: mockDeleteNotification,
      refetch: vi.fn()
    });
  });

  it('should render create notification form when having notifications.send permission', () => {
    vi.mocked(useActionGuard).mockReturnValue({
      isSuperAdmin: false,
      canDo: (action: string) => action === 'notifications.send'
    });

    render(<NotificationsTab />);
    
    // Form should exist
    expect(screen.getByPlaceholderText('admin_notifications.tab.placeholder')).toBeInTheDocument();
  });

  it('should not render create notification form when missing notifications.send permission', () => {
    vi.mocked(useActionGuard).mockReturnValue({
      isSuperAdmin: false,
      canDo: () => false
    } as ReturnType<typeof useActionGuard>);

    render(<NotificationsTab />);
    
    // Form should not exist
    expect(screen.queryByPlaceholderText('admin_notifications.tab.placeholder')).not.toBeInTheDocument();
  });

  it('should disable toggle status button when missing notifications.send permission', () => {
    vi.mocked(useActionGuard).mockReturnValue({
      isSuperAdmin: false,
      canDo: () => false
    } as ReturnType<typeof useActionGuard>);

    render(<NotificationsTab />);
    
    // The active/inactive button in the table
    const toggleBtn = screen.getByText('admin_notifications.tab.active').closest('button');
    expect(toggleBtn).toBeDisabled();
  });

  it('should not render delete button when missing notifications.send permission', () => {
    vi.mocked(useActionGuard).mockReturnValue({
      isSuperAdmin: false,
      canDo: () => false
    } as ReturnType<typeof useActionGuard>);

    render(<NotificationsTab />);
    
    // The delete button uses title 'admin_notifications.tab.delete_title'
    expect(screen.queryByTitle('admin_notifications.tab.delete_title')).not.toBeInTheDocument();
  });

  it('shows an error instead of an empty list when loading fails', () => {
    vi.mocked(useActionGuard).mockReturnValue({ isSuperAdmin: false, canDo: () => false });
    vi.mocked(useNotifications).mockReturnValue({ ...useNotifications(), notifications: [], isError: true });

    render(<NotificationsTab />);

    expect(screen.getByText('common.error')).toBeInTheDocument();
    expect(screen.queryByText('admin_notifications.tab.empty')).not.toBeInTheDocument();
  });
});
