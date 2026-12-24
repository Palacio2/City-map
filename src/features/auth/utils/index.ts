import type { KeyboardEvent } from 'react';

/** Email and password fields take only what every keyboard layout can repeat at the next sign-in. */
const NOT_ASCII = /[^\x21-\x7E]/g;

export const blockNonAscii = (e: KeyboardEvent<HTMLInputElement>): void => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.length === 1 && e.key.replace(NOT_ASCII, '') === '') e.preventDefault();
};

export const keepAscii = (value: string): string => value.replace(NOT_ASCII, '');

export const calculatePasswordStrength = (pass: string): number => {
  if (!pass) return 0;
  return (pass.length > 7 ? 1 : 0) + (/[A-Z]/.test(pass) ? 1 : 0) + (/\d/.test(pass) ? 1 : 0) + (/[^A-Za-z0-9]/.test(pass) ? 1 : 0);
};
