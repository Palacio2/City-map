import { renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useAdmin } from '../context/useAdmin';
import type { AdminContextType, AdminUser } from '../types/admin.types';
import { useActionGuard } from './useActionGuard';

vi.mock('../context/useAdmin', () => ({ useAdmin: vi.fn() }));

const guardFor = (currentAdmin: Partial<AdminUser> | null) => {
  vi.mocked(useAdmin).mockReturnValue({ currentAdmin } as AdminContextType);
  return renderHook(() => useActionGuard()).result.current;
};

it('allows nothing without an admin', () => {
  const guard = guardFor(null);
  expect(guard.isSuperAdmin).toBe(false);
  expect(guard.canDo('dashboard')).toBe(false);
});

it('allows a super admin everything', () => {
  const guard = guardFor({ role: 'super_admin', allowed_tabs: [] });
  expect(guard.isSuperAdmin).toBe(true);
  expect(guard.canDo('users.delete')).toBe(true);
});

it('allows an ordinary admin only the granted actions of a granted tab', () => {
  const guard = guardFor({ role: 'admin', allowed_tabs: ['users', 'users.delete', 'fields.edit'] });
  expect(guard.isSuperAdmin).toBe(false);
  expect(guard.canDo('users.delete')).toBe(true);
  expect(guard.canDo('users.terminate')).toBe(false);
  expect(guard.canDo('fields.edit')).toBe(false);
});
