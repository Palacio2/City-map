import { useState, useCallback, useRef, useEffect } from 'react';
import { EdgeError } from '@/shared/api/edgeClient';
import { aiApi } from '../api/aiApi';
import { AI_LIMITS } from '@shared/aiContract';
import type { AiChatError, AiMessage, AiPreferences } from '../types';

/** Tells the person whether to wait, to come back later or simply to try again. */
function chatError(error: unknown): AiChatError {
  const status = error instanceof EdgeError ? error.status : null;
  if (status === 429) return 'limit';
  if (status === 401 || status === 403) return 'access';
  return status === 503 ? 'unavailable' : 'failed';
}

// Only completed turns belong in the next request's history.
function boundedHistory(messages: AiMessage[]) {
  const history = messages.slice(-AI_LIMITS.historyMessages);
  let size = history.reduce((total, row) => total + row.content.length, 0);
  while (size > AI_LIMITS.historyChars && history.length) {
    size -= history.splice(0, 2).reduce((total, row) => total + row.content.length, 0);
  }
  return history;
}

export const useAiChat = (preferences: AiPreferences | null) => {
  const [messages, setMessages] = useState<AiMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<AiChatError | null>(null);
  const transcript = useRef<AiMessage[]>([]);
  const generation = useRef(0);
  const busy = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => () => { generation.current++; busy.current = false; }, []);

  /** False: the question was not answered and has to stay in the input. */
  const sendMessage = useCallback(async (text: string): Promise<boolean> => {
    const content = text.trim();
    if (!content || busy.current) return false;
    if (content.length > AI_LIMITS.messageChars) { setError('too_long'); return false; }
    busy.current = true;
    setIsTyping(true);
    setError(null);
    const requestGeneration = generation.current;
    const history = boundedHistory(transcript.current);
    const userMessage: AiMessage = { id: crypto.randomUUID(), role: 'user', content, timestamp: Date.now() };
    setMessages([...transcript.current, userMessage]);
    try {
      const reply = await aiApi.chat(content, history, preferences);
      if (generation.current !== requestGeneration) return true;
      const assistant: AiMessage = { id: crypto.randomUUID(), role: 'assistant', content: reply, timestamp: Date.now() };
      transcript.current = boundedHistory([...transcript.current, userMessage, assistant]);
      setMessages(transcript.current);
      return true;
    } catch (reason) {
      if (generation.current !== requestGeneration) return true;
      setMessages(transcript.current);
      setError(chatError(reason));
      return false;
    } finally {
      if (generation.current === requestGeneration) {
        busy.current = false;
        setIsTyping(false);
      }
    }
  }, [preferences]);

  const clearChat = useCallback(() => {
    generation.current++;
    busy.current = false;
    transcript.current = [];
    setMessages([]);
    setIsTyping(false);
    setError(null);
  }, []);
  return { messages, isTyping, error, sendMessage, clearChat, messagesEndRef };
};
