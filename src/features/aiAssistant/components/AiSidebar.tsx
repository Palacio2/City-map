import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { FaTimes, FaPaperPlane, FaCog, FaTrashAlt } from 'react-icons/fa';
import { AI_LIMITS } from '@shared/aiContract';
import { useAiChat } from '../hooks/useAiChat';
import { useDialog } from '@/shared/hooks/useDialog';
import { useExitTransition } from '@/shared/hooks/useExitTransition';
import { LogoMark } from '@/shared/ui/LogoMark';
import ChatMessages from './ChatMessages';
import type { AiSidebarProps } from '../types';

export default function AiSidebar({ isOpen, preferences, onClose, onOpenSettings, onClearPreferences }: AiSidebarProps) {
  const { t } = useTranslation('db');
  const { messages, isTyping, error, sendMessage, clearChat, messagesEndRef } = useAiChat(preferences);
  const [input, setInput] = useState('');

  const { isVisible, isClosing } = useExitTransition(isOpen);
  const dialogRef = useDialog<HTMLElement>(isOpen, onClose);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, messagesEndRef]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const question = input;
    setInput('');
    if (!await sendMessage(question)) setInput(question);
  };

  const handleClear = () => {
    clearChat();
    onClearPreferences();
    onOpenSettings();
  };

  if (!isVisible) return null;

  const sidebarContent = (
    <div className={`fixed inset-0 z-[3000] flex justify-end bg-black/40 backdrop-blur-xs ${isClosing ? 'animate-fadeOutOverlay' : 'animate-fadeInOverlay'}`}>
      <button
        type="button"
        className="absolute inset-0 w-full h-full bg-transparent border-none cursor-default"
        onClick={onClose}
        aria-label={t('ia.assistant.sidebar.tooltip_close')}
        tabIndex={-1}
      />
      <aside ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="ai-chat-title" className={`relative w-full max-w-[400px] h-full bg-surface border-l border-borderClient flex flex-col shadow-2xl ${isClosing ? 'animate-slideRightOut' : 'animate-slideLeft'}`}>
        <header className="flex items-center justify-between p-4 border-b border-borderClient bg-body/50">
          <h2 id="ai-chat-title" className="font-heading font-bold text-lg leading-none text-textMain flex items-center gap-3 m-0 min-w-0">
            <LogoMark className="w-9 h-9 shrink-0" />
            {t('ia.assistant.sidebar.title')}
          </h2>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-8 h-8 rounded-full flex items-center justify-center text-textSecondary hover:bg-hover hover:text-accent transition-colors cursor-pointer"
              title={t('ia.assistant.sidebar.tooltip_settings')}
            >
              <FaCog />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="w-8 h-8 rounded-full flex items-center justify-center text-textSecondary hover:bg-danger/10 hover:text-danger transition-colors cursor-pointer"
              title={t('ia.assistant.sidebar.tooltip_clear')}
            >
              <FaTrashAlt />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-textSecondary hover:bg-hover hover:text-textMain transition-colors cursor-pointer"
              title={t('ia.assistant.sidebar.tooltip_close')}
            >
              <FaTimes />
            </button>
          </div>
        </header>

        <ChatMessages messages={messages} isTyping={isTyping} error={error} endRef={messagesEndRef} />

        <form onSubmit={handleSubmit} className="p-4 border-t border-borderClient bg-body/50">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              maxLength={AI_LIMITS.messageChars}
              onChange={e => setInput(e.target.value)}
              aria-label={t('ia.assistant.sidebar.input_placeholder')}
              placeholder={t('ia.assistant.sidebar.input_placeholder')}
              className="w-full bg-surface border border-borderClient rounded-full pl-4 pr-12 py-3 text-sm text-textMain focus:outline-hidden focus:border-accent focus:ring-1 focus:ring-accent"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              aria-label={t('feedback.actions.submit')}
              className="absolute right-2 w-8 h-8 rounded-full bg-accent text-onAccent flex items-center justify-center disabled:opacity-50 transition-transform active:scale-95 cursor-pointer"
            >
              <FaPaperPlane className="text-xs -ml-0.5" />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );

  return createPortal(sidebarContent, document.body);
}