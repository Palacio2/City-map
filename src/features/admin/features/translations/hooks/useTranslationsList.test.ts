import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'vitest';
import { useTranslationsList } from './useTranslationsList';

const rows = Array.from({ length: 51 }, (_, i) => ({ translation_key: `key.${i}`, uk: `текст ${i}`, pl: '', en: '' }));

it('shows the last existing page after its only row was deleted', () => {
  const { result, rerender } = renderHook(({ items }) => useTranslationsList(items), { initialProps: { items: rows } });
  act(() => result.current.setPage(2));
  expect(result.current.pageItems).toHaveLength(1);
  rerender({ items: rows.slice(0, 50) });
  expect(result.current.page).toBe(1);
  expect(result.current.pageItems).toHaveLength(50);
});

it('returns to the first page of the results when the search changes', () => {
  const { result } = renderHook(() => useTranslationsList(rows));
  act(() => result.current.setPage(2));
  act(() => result.current.search('текст'));
  expect(result.current.page).toBe(1);
  expect(result.current.filteredCount).toBe(51);
});
