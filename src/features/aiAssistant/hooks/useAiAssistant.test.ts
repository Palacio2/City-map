import { act, renderHook } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { useAiAssistant } from './useAiAssistant';

const prefs = { city: 'Kraków', budget: '', purpose: 'living' };
beforeEach(() => localStorage.clear());

it('hands preferences saved in the dialog to the already mounted chat', () => {
  const { result } = renderHook(useAiAssistant);
  act(() => result.current.open());
  expect(result.current.isModalOpen).toBe(true);
  act(() => result.current.saveSettings(prefs));
  expect(result.current.preferences).toEqual(prefs);
  expect(result.current).toMatchObject({ isModalOpen: false, isSidebarOpen: true });
});

it('asks for settings again after they were cleared', () => {
  const { result } = renderHook(useAiAssistant);
  act(() => result.current.saveSettings(prefs));
  act(() => { result.current.clearPreferences(); result.current.openSettings(); });
  act(() => result.current.closeModal());
  act(() => result.current.open());
  expect(result.current).toMatchObject({ isModalOpen: true, isSidebarOpen: false });
});
