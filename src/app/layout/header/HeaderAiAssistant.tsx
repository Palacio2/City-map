import { lazy, Suspense } from 'react';
import type { useAiAssistant } from '@/features/aiAssistant/hooks/useAiAssistant';

const AiAssistantModal = lazy(() => import('@/features/aiAssistant/components/AiAssistantModal'));
const AiSidebar = lazy(() => import('@/features/aiAssistant/components/AiSidebar'));

interface HeaderAiAssistantProps {
  readonly assistant: ReturnType<typeof useAiAssistant>;
  readonly canUseAi: boolean;
  readonly userId?: string;
}

export default function HeaderAiAssistant({ assistant, canUseAi, userId }: HeaderAiAssistantProps) {
  return (
    <Suspense fallback={null}>
      {assistant.isModalOpen && <AiAssistantModal
        isOpen={assistant.isModalOpen}
        preferences={assistant.preferences}
        onClose={assistant.closeModal}
        onSave={assistant.saveSettings}
      />}
      {assistant.hasOpened && canUseAi && <AiSidebar
        key={userId}
        isOpen={assistant.isSidebarOpen}
        preferences={assistant.preferences}
        onClose={assistant.closeSidebar}
        onOpenSettings={assistant.openSettings}
        onClearPreferences={assistant.clearPreferences}
      />}
    </Suspense>
  );
}
