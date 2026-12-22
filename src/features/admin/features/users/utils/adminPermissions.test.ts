import { expect, it } from 'vitest';
import { withoutOrphanActions } from './adminPermissions';

it('revokes the hidden actions of a tab that is no longer granted', () => {
  expect(withoutOrphanActions(['dashboard', 'users.delete', 'users.gift_sub', 'fields', 'fields.edit']))
    .toEqual(['dashboard', 'fields', 'fields.edit']);
});
