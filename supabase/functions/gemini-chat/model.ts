import type { AiChatRequest } from '../../../shared/aiContract.ts';
import { AI_LIMITS } from '../../../shared/aiContract.ts';
import { OFF_TOPIC } from './instruction.ts';

// Plain HTTP on purpose: one request format, no SDK to keep up to date.
// Before changing the model check its shutdown date: https://aistudio.google.com/docs/deprecations
const MODEL = 'gemini-3.5-flash-lite';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const TIMEOUT_MS = 40_000;
const MAX_TOOL_ROUNDS = 3;

interface FunctionCall { id?: string; name: string; args?: Record<string, unknown> }
interface Part { text?: string; thought?: boolean; functionCall?: FunctionCall; functionResponse?: unknown }
interface Content { role: 'user' | 'model'; parts: Part[] }
interface Answer { candidates?: { content?: Content; finishReason?: string }[]; promptFeedback?: { blockReason?: string } }

export interface ChatOptions {
  readonly apiKey: string;
  readonly instruction: string;
  readonly request: Pick<AiChatRequest, 'message' | 'history'>;
  readonly tool: { name: string; description: string; parameters: unknown };
  /** Returns the data for the model, or `{ error }` when its arguments are not acceptable. */
  readonly callTool: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
  readonly timeoutMs?: number;
}
export type ChatResult = { status: 'complete' | 'truncated'; text: string } | { status: 'blocked' } | { status: 'off_topic' };

async function generate(options: ChatOptions, contents: Content[], allowTools: boolean, signal: AbortSignal): Promise<Answer> {
  const response = await fetch(ENDPOINT, {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: options.instruction }] },
      contents,
      tools: [{ functionDeclarations: [options.tool] }],
      toolConfig: { functionCallingConfig: { mode: allowTools ? 'AUTO' : 'NONE' } },
      // Thinking counts towards the output limit, so keep it minimal.
      generationConfig: { maxOutputTokens: AI_LIMITS.outputTokens, thinkingConfig: { thinkingLevel: 'MINIMAL' } },
    }),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw Object.assign(new Error('AI provider refused the request'), { status: response.status });
  }
  return await response.json() as Answer;
}

export async function runChat(options: ChatOptions): Promise<ChatResult> {
  const signal = AbortSignal.timeout(options.timeoutMs ?? TIMEOUT_MS);
  const contents: Content[] = [
    ...options.request.history.map(({ role, content }): Content => ({ role: role === 'user' ? 'user' : 'model', parts: [{ text: content }] })),
    { role: 'user', parts: [{ text: options.request.message }] },
  ];
  for (let round = 0; ; round++) {
    const answer = await generate(options, contents, round < MAX_TOOL_ROUNDS, signal);
    const candidate = answer.candidates?.[0];
    const parts = candidate?.content?.parts ?? [];
    const calls = parts.flatMap(part => part.functionCall ? [part.functionCall] : []);
    if (calls.length > 0 && round < MAX_TOOL_ROUNDS) {
      // The model's turn goes back unchanged: it carries the signatures the next request needs.
      contents.push({ role: 'model', parts }, { role: 'user', parts: await Promise.all(calls.map(async call => ({
        functionResponse: {
          ...(call.id ? { id: call.id } : {}), name: call.name,
          response: call.name === options.tool.name ? await options.callTool(call.args ?? {}) : { error: 'Unknown function' },
        },
      }))) });
      continue;
    }
    const text = parts.filter(part => !part.thought).map(part => part.text ?? '').join('').trim();
    const reason = candidate?.finishReason;
    // The assistant has no reason to write code, so a code block means it was talked into a foreign task.
    if (text.includes(OFF_TOPIC) || text.includes('```')) return { status: 'off_topic' };
    if (text && reason === 'MAX_TOKENS') return { status: 'truncated', text };
    if (text && (!reason || reason === 'STOP')) return { status: 'complete', text };
    if (answer.promptFeedback?.blockReason || ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII', 'RECITATION'].includes(reason ?? '')) {
      return { status: 'blocked' };
    }
    throw new Error(`AI returned no answer (${reason ?? 'no candidate'})`);
  }
}
