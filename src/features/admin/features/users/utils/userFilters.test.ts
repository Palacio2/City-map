import { expect, it } from 'vitest';
import { countUsers, filterUsers } from './userFilters';
import type { UserRow } from '../types';

const users: UserRow[] = [
  { id: 'a1', email: 'old@x.pl', role: 'user', plan: 'premium', created_at: '2026-01-01' },
  { id: 'b2', email: 'new@x.pl', role: 'admin', plan: 'realtor', created_at: '2026-02-01' },
  { id: 'c3', email: 'root@y.pl', role: 'super_admin', plan: 'free', created_at: '2026-01-15' },
];

it('combines the search with the tab and lists the newest accounts first', () => {
  expect(filterUsers(users, 'X.PL', 'all').map(u => u.id)).toEqual(['b2', 'a1']);
  expect(filterUsers(users, 'x.pl', 'premium').map(u => u.id)).toEqual(['a1']);
  expect(filterUsers(users, '', 'unknown')).toHaveLength(3);
});

it('counts every tab from the full list', () => {
  expect(countUsers(users)).toEqual({ all: 3, super_admin: 1, admin: 1, user: 1, realtor: 1, premium: 1 });
});
