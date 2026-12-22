import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useCopiedId } from './useCopiedId';

const writeText = vi.fn();
beforeEach(() => {
  vi.useFakeTimers();
  writeText.mockReset().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { clipboard: { writeText } });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

it('confirms each copy for its full time, whatever was copied before it', async () => {
  const { result } = renderHook(() => useCopiedId());
  await act(() => result.current.copyId('first'));
  act(() => { vi.advanceTimersByTime(1500); });
  await act(() => result.current.copyId('second'));
  act(() => { vi.advanceTimersByTime(1500); });
  expect(result.current.copiedId).toBe('second');
  act(() => { vi.advanceTimersByTime(300); });
  expect(result.current.copiedId).toBeNull();
});

it('does not confirm a copy that the browser refused', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  writeText.mockRejectedValue(new Error('denied'));
  const { result } = renderHook(() => useCopiedId());
  await act(() => result.current.copyId('first'));
  expect(result.current.copiedId).toBeNull();
});
