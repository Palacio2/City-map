import { expect, it } from 'vitest';
import { getChangePasswordSchema, getProfileEditSchema } from './index';

const t = (key: string) => key;
const accepts = (password: string) =>
  getChangePasswordSchema(t).safeParse({ newPassword: password, confirmPassword: password }).success;

it.each(['Good pass1!', 'Goodпароль1!'])('rejects "%s", which the sign-in field cannot accept', password => {
  expect(accepts(password)).toBe(false);
});
it('accepts a strong password of supported characters', () => {
  expect(accepts('Goodpass1!')).toBe(true);
});
it('does not accept a name made only of spaces', () => {
  const result = getProfileEditSchema(t).safeParse({ name: '   ', email: 'a@example.com' });
  expect(result.success).toBe(false);
});
