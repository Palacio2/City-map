import { beforeEach, expect, it } from 'vitest';
import { authStorage, setRememberSession } from './authStorage';

beforeEach(() => { window.localStorage.clear(); window.sessionStorage.clear(); });

it('keeps a remembered session after the browser closes', () => {
  setRememberSession(true);
  authStorage.setItem('token', 'A');
  window.sessionStorage.clear();
  expect(authStorage.getItem('token')).toBe('A');
});
it('forgets the session with the tab when "remember me" is off, including an older copy', () => {
  authStorage.setItem('token', 'old');
  setRememberSession(false);
  authStorage.setItem('token', 'A');
  expect(authStorage.getItem('token')).toBe('A');
  window.sessionStorage.clear();
  expect(authStorage.getItem('token')).toBeNull();
});
it('signing out clears both places', () => {
  window.localStorage.setItem('token', 'A'); window.sessionStorage.setItem('token', 'A');
  authStorage.removeItem('token');
  expect(authStorage.getItem('token')).toBeNull();
});
