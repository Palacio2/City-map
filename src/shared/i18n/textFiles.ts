import type { BackendModule } from 'i18next';

/** Set by scripts/vite-first-screen.ts when the site is built; the same address is in public/boot.js. */
const version = import.meta.env.VITE_LOCALES_VERSION as string | undefined;

/** The build moves the texts of the admin panel to files of their own; before that every text is in one file. */
const address = (language: string, namespace: string) => version
  ? `/locales/${namespace === 'admin' ? 'admin.' : ''}${language}.json?v=${version}`
  : `/locales/${language}.json`;

/** Downloads the texts. After a lost connection or an error of the server i18next tries again by itself. */
export const textFiles: BackendModule = {
  type: 'backend',
  init() { /* Nothing to set up. */ },
  read(language, namespace, done) {
    let canRetry = true;
    fetch(address(language, namespace)).then(response => {
      canRetry = response.ok || response.status >= 500;
      if (!response.ok) throw new Error(`Texts "${language}": HTTP ${response.status}`);
      return response.json();
    }).then(texts => done(null, texts), error => done(error, canRetry));
  },
};
