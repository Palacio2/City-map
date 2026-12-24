import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useScrollingDown } from './useScrollingDown';

const scrollTo = (y: number) => act(() => {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  window.dispatchEvent(new Event('scroll'));
});

it('is true only on the way down, away from the top', () => {
  const { result } = renderHook(() => useScrollingDown());
  scrollTo(50);
  expect(result.current).toBe(false);
  scrollTo(400);
  expect(result.current).toBe(true);
  scrollTo(395);
  expect(result.current).toBe(true);
  scrollTo(300);
  expect(result.current).toBe(false);
});
