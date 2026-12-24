import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { FaExclamationCircle } from 'react-icons/fa';
import ReactMarkdown from 'react-markdown';
import type { AiChatError, AiMessage } from '../types';

const ERROR_TEXTS: Record<AiChatError, string> = {
  limit: 'ia.assistant.sidebar.error_limit',
  access: 'ia.assistant.sidebar.error_access',
  unavailable: 'ia.assistant.sidebar.error_unavailable',
  too_long: 'ia.assistant.sidebar.error_too_long',
  failed: 'ia.assistant.sidebar.error_msg',
};

interface ChatMessagesProps {
  readonly messages: AiMessage[];
  readonly isTyping: boolean;
  readonly error: AiChatError | null;
  readonly endRef: RefObject<HTMLDivElement>;
}

export default function ChatMessages({ messages, isTyping, error, endRef }: ChatMessagesProps) {
  const { t } = useTranslation('db');

  return (
    <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-scrollbar">
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center text-textSecondary gap-4 opacity-70">
          <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center text-accent text-2xl">
            AI
          </div>
          <p className="max-w-[250px]">{t('ia.assistant.sidebar.welcome_title')}</p>
        </div>
      )}
      {messages.map(msg => (
        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[0.95rem] ${msg.role === 'user' ? 'bg-accent text-onAccent rounded-br-none' : 'bg-hover text-textMain border border-borderClient rounded-bl-none'}`}>
            <div className="prose prose-sm dark:prose-invert">
              <ReactMarkdown>
                {msg.content}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      ))}
      {isTyping && (
        <div className="flex justify-start">
          <div className="bg-hover border border-borderClient rounded-2xl rounded-bl-none px-4 py-3 flex gap-1.5 items-center">
            <span className="w-2 h-2 rounded-full bg-textSecondary animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-textSecondary animate-bounce [animation-delay:0.2s]" />
            <span className="w-2 h-2 rounded-full bg-textSecondary animate-bounce [animation-delay:0.4s]" />
          </div>
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-center gap-2 text-danger bg-danger/10 p-3 rounded-lg text-sm">
          <FaExclamationCircle />
          {t(ERROR_TEXTS[error])}
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}
