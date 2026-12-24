import { callEdge } from '@/shared/api/edgeClient';
import i18n from '@/shared/i18n/i18n';
import { AI_LIMITS, parseAiRequest } from '@shared/aiContract';
import { DEFAULT_LANGUAGE } from '@shared/languages';
import type { AiMessage, AiPreferences } from '../types';

export const aiApi = {
  chat: async (message: string, history: AiMessage[], prefs: AiPreferences | null): Promise<string> => {
    const body = parseAiRequest({ message,
      history: history.map(({ role, content }) => ({ role, content })), context: prefs,
      language: i18n.resolvedLanguage?.split('-')[0] || DEFAULT_LANGUAGE });
    const data = await callEdge('gemini-chat', { body: { ...body } });
    const text = data && typeof data === 'object' && 'text' in data ? data.text : null;
    if (typeof text !== 'string' || !text.trim() || text.length > AI_LIMITS.responseChars) throw new Error('Invalid AI response');
    return text;
  }
};
