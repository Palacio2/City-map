import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const bundle = await build({ entryPoints: ['supabase/functions/gemini-chat/model.ts'], bundle: true, write: false, format: 'esm', platform: 'node' });
const { runChat } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].text).toString('base64'));
const realFetch = globalThis.fetch;
let replies, sent, toolCalls;
const text = (value, finishReason = 'STOP') => ({ candidates: [{ content: { role: 'model', parts: [{ text: value }] }, finishReason }] });
const call = args => ({ candidates: [{ content: { role: 'model', parts: [{ functionCall: { id: 'c1', name: 'find', args }, thoughtSignature: 'sig' }] }, finishReason: 'STOP' }] });
const chat = (patch = {}) => runChat({ apiKey: 'fixture-key', instruction: 'Be brief', request: { message: 'Hi', history: [{ role: 'assistant', content: 'Earlier' }] },
  tool: { name: 'find', description: '', parameters: {} }, callTool: async args => { toolCalls.push(args); return args.city ? { districts: ['Praga'] } : { error: 'Invalid city' }; }, ...patch });
beforeEach(() => {
  replies = []; sent = []; toolCalls = [];
  globalThis.fetch = async (url, init) => { sent.push({ url, headers: init.headers, body: JSON.parse(init.body) }); return Response.json(replies.shift()); };
});
after(() => { globalThis.fetch = realFetch; });

test('a plain answer is returned and the key never appears in the address', async () => {
  replies = [text('Hello')];
  assert.deepEqual(await chat(), { status: 'complete', text: 'Hello' });
  assert.equal(sent[0].url.includes('fixture-key'), false);
  assert.deepEqual(sent[0].body.contents.map(item => item.role), ['model', 'user']);
});
test('the model may correct refused arguments, and its turn is sent back unchanged', async () => {
  replies = [call({}), call({ city: 'Warsaw' }), text('Praga')];
  assert.equal((await chat()).text, 'Praga');
  assert.deepEqual(toolCalls, [{}, { city: 'Warsaw' }]);
  assert.equal(sent[1].body.contents.at(-2).parts[0].thoughtSignature, 'sig');
  assert.deepEqual(sent[1].body.contents.at(-1).parts[0].functionResponse, { id: 'c1', name: 'find', response: { error: 'Invalid city' } });
});
test('a model that only asks for data is stopped', async () => {
  replies = Array.from({ length: 10 }, () => call({ city: 'Warsaw' }));
  await assert.rejects(chat(), /no answer/);
  assert.equal(sent.length, 4);
  assert.equal(sent.at(-1).body.toolConfig.functionCallingConfig.mode, 'NONE');
});
test('a cut answer is marked, a refusal is explained and silence is an error', async () => {
  replies = [text('Half of', 'MAX_TOKENS')];
  assert.equal((await chat()).status, 'truncated');
  replies = [{ promptFeedback: { blockReason: 'SAFETY' } }];
  assert.deepEqual(await chat(), { status: 'blocked' });
  replies = [text('', 'MAX_TOKENS')];
  await assert.rejects(chat(), /no answer/);
});
test('a foreign request and any program code become a refusal, even when the answer is cut', async () => {
  for (const reply of [text('OFF_TOPIC'), text('**OFF_TOPIC**.'), text('Here you go:\n```python\nprint(1)\n```'), text('```python\nprint(', 'MAX_TOKENS')]) {
    replies = [reply];
    assert.deepEqual(await chat(), { status: 'off_topic' });
  }
});
test('a database failure is not handed to the model', async () => {
  replies = [call({ city: 'Warsaw' })];
  await assert.rejects(chat({ callTool: async () => { throw new Error('database down'); } }), /database down/);
});
test('a hanging or failing provider ends the request', async () => {
  globalThis.fetch = (_url, { signal }) => new Promise((_, reject) => { signal.addEventListener('abort', () => reject(signal.reason)); });
  const keepAlive = setTimeout(() => {}, 1000);
  await assert.rejects(chat({ timeoutMs: 20 }), { name: 'TimeoutError' });
  clearTimeout(keepAlive);
  globalThis.fetch = async () => new Response('quota details', { status: 429 });
  await assert.rejects(chat(), error => error.status === 429 && !/quota details/.test(error.message));
});
