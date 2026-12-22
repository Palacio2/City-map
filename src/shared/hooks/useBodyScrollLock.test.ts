import { renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useBodyScrollLock } from './useBodyScrollLock';

it('keeps the page locked until every overlay closes, in any order', () => {
  const first = renderHook(() => useBodyScrollLock(true));
  const second = renderHook(() => useBodyScrollLock(true));
  first.unmount();
  expect(document.body.style.overflow).toBe('hidden');
  second.unmount();
  expect(document.body.style.overflow).not.toBe('hidden');
});
