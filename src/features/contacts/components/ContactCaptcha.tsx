import { useEffect, useRef } from 'react';
import { loadTurnstile, type Turnstile } from '../utils/turnstile';

interface ContactCaptchaProps {
  readonly onToken: (token: string) => void;
  readonly onError: () => void;
}

export function ContactCaptcha({ onToken, onError }: ContactCaptchaProps) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    let widget: string | undefined;
    let api: Turnstile | undefined;
    const fail = () => { if (active) { onToken(''); onError(); } };
    const sitekey = import.meta.env.VITE_CONTACT_TURNSTILE_SITE_KEY;
    if (!sitekey) { fail(); return; }

    void loadTurnstile().then(loaded => {
      if (!active || !container.current) return;
      api = loaded;
      widget = api.render(container.current, {
        sitekey, action: 'contact', size: 'flexible',
        callback: (token: string) => { if (active) onToken(token); },
        'expired-callback': () => { if (active) onToken(''); },
        'error-callback': fail,
      });
    }).catch(fail);

    return () => {
      active = false;
      if (widget !== undefined) api?.remove(widget);
    };
  }, [onToken, onError]);

  return <div ref={container} />;
}
