import { useCallback, useState } from 'react';
import { useAiPreferences } from './useAiPreferences';
import type { AiPreferences } from '../types';

/** Owns the preferences shared by the settings dialog and the chat sidebar, and which of them is open. */
export const useAiAssistant = () => {
  const { preferences, savePreferences, clearPreferences } = useAiPreferences();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const open = useCallback(() => {
    setHasOpened(true);
    if (preferences) setIsSidebarOpen(true);
    else setIsModalOpen(true);
  }, [preferences]);

  const openSettings = useCallback(() => {
    setIsSidebarOpen(false);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => setIsModalOpen(false), []);
  const closeSidebar = useCallback(() => setIsSidebarOpen(false), []);

  const saveSettings = useCallback((next: AiPreferences) => {
    savePreferences(next);
    setIsModalOpen(false);
    setIsSidebarOpen(true);
  }, [savePreferences]);

  return {
    preferences, isModalOpen, isSidebarOpen, hasOpened,
    open, openSettings, closeModal, closeSidebar, saveSettings, clearPreferences
  };
};
