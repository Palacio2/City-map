import type { PaidPlan } from '@shared/planRules';
import { STORAGE_PREFIXES } from '@/shared/config/constants';

type GiftAction = 'grant_subscription' | 'revoke_gift';
type Send = (action: GiftAction, payload: Record<string, unknown>) => Promise<unknown>;
type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem' | 'removeItem'>;
const GIFT_PLAN: PaidPlan = 'realtor';
const keyPrefix = STORAGE_PREFIXES.GIFT_REQUEST;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function browserStorage(): Storage | undefined {
  try { return window.sessionStorage; } catch { return undefined; }
}

// Retain uncertain requests after network errors, including a page reload in the
// same tab. Only an acknowledged success starts a new administrative operation. It
// also retires every uncertain request for that recipient: replaying one later would
// return its old receipt without changing the gift.
export function createGiftCommands(actorId: string | undefined, send: Send, storage = browserStorage()) {
  const requestIds = new Map<string, string>();
  const running = new Map<string, { key: string; promise: Promise<unknown> }>();
  const retireRequests = (target: string) => {
    const prefixes = (['grant_subscription', 'revoke_gift'] satisfies GiftAction[])
      .map(action => keyPrefix + JSON.stringify([actorId, action, target]).slice(0, -1) + ',');
    const isRetired = (key: string) => prefixes.some(prefix => key.startsWith(prefix));
    [...requestIds.keys()].filter(isRetired).forEach(key => requestIds.delete(key));
    try {
      Object.keys(storage ?? {}).filter(isRetired).forEach(key => storage?.removeItem(key));
    } catch { /* Storage can be disabled. */ }
  };
  return (action: GiftAction, userId: string, days?: number): Promise<unknown> => {
    if (!actorId) return Promise.reject(new Error('Admin identity unavailable'));
    const target = userId.toLowerCase();
    const key = keyPrefix + JSON.stringify([actorId, action, target, days ?? null]);
    const active = running.get(target);
    if (active) return active.key === key ? active.promise : Promise.reject(new Error('Gift operation in progress'));
    let requestId = requestIds.get(key);
    if (!requestId) {
      try {
        const saved = storage?.getItem(key);
        if (saved && uuid.test(saved)) requestId = saved;
      } catch { /* In-memory retry protection remains available. */ }
      requestId ??= crypto.randomUUID();
      requestIds.set(key, requestId);
      try { storage?.setItem(key, requestId); } catch { /* Storage can be disabled. */ }
    }
    const payload = { userId: target, requestId, ...(action === 'grant_subscription' ? { plan_name: GIFT_PLAN, days } : {}) };
    const promise = Promise.resolve().then(() => send(action, payload)).then(result => {
      retireRequests(target);
      return result;
    }).finally(() => { running.delete(target); });
    running.set(target, { key, promise });
    return promise;
  };
}
