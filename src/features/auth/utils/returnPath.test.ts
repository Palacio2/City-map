import { beforeEach, expect, it } from 'vitest';
import { rememberReturnPath, returnPathFrom, takeReturnPath } from './returnPath';

beforeEach(() => window.sessionStorage.clear());

it('returns to the page that required sign-in, with its query', () => {
  expect(returnPathFrom({ from: { pathname: '/payment', search: '?plan=realtor' } })).toBe('/payment?plan=realtor');
});
it.each([null, {}, { from: { pathname: '//evil.example' } }, { from: { pathname: '/login' } }])('uses the home page for %j', state => {
  expect(returnPathFrom(state)).toBe('/');
});
it('hands the page over to the provider callback once', () => {
  rememberReturnPath('/favorites');
  expect(takeReturnPath()).toBe('/favorites');
  expect(takeReturnPath()).toBe('/');
});
