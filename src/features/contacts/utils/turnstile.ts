export interface Turnstile {
  render(container: HTMLElement, options: Record<string, unknown>): string;
  remove(id: string): void;
}

declare global { interface Window { turnstile?: Turnstile } }

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const LOAD_TIMEOUT_MS = 15000;

let loading: Promise<Turnstile> | undefined;

/** Loads the Turnstile script once; a failed load can be retried. */
export function loadTurnstile(): Promise<Turnstile> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loading) {
    loading = new Promise<Turnstile>((resolve, reject) => {
      const script = document.createElement('script');
      const timer = window.setTimeout(() => fail(), LOAD_TIMEOUT_MS);
      const fail = () => {
        window.clearTimeout(timer);
        script.remove();
        reject(new Error('Verification unavailable'));
      };
      script.src = SCRIPT_URL;
      script.async = true;
      script.onload = () => {
        window.clearTimeout(timer);
        if (window.turnstile) resolve(window.turnstile);
        else fail();
      };
      script.onerror = fail;
      document.head.appendChild(script);
    }).catch(error => { loading = undefined; throw error; });
  }
  return loading;
}
