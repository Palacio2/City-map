export interface AiPreferences {
  city: string;
  budget: string;
  purpose: string;
}

export interface AiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface AiSidebarProps {
  readonly isOpen: boolean;
  readonly preferences: AiPreferences | null;
  readonly onClose: () => void;
  readonly onOpenSettings: () => void;
  readonly onClearPreferences: () => void;
}

export interface AiAssistantModalProps {
  readonly isOpen: boolean;
  /** The settings saved earlier. */
  readonly preferences: AiPreferences | null;
  readonly onClose: () => void;
  readonly onSave: (preferences: AiPreferences) => void;
}

export type AiChatError = 'limit' | 'access' | 'unavailable' | 'too_long' | 'failed';
