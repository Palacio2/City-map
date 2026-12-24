import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';
import { isLanguage, LANGUAGES } from '@shared/languages';

/** Set by scripts/vite-first-screen.ts when the site is built. */
const version = import.meta.env.VITE_LOCALES_VERSION as string | undefined;

// Owned here, not by page metadata: several routes render no SeoMeta.
i18n.on('languageChanged', language => { document.documentElement.lang = language; });

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    // Every language has every text (checked by tests), so a second file is not downloaded.
    fallbackLng: code => isLanguage(code?.slice(0, 2)) ? [] : ['en'],
    supportedLngs: [...LANGUAGES],
    detection: {
      order: ['localStorage', 'cookie', 'navigator'],
      caches: ['localStorage', 'cookie'],
    },
    backend: {
      loadPath: `/locales/{{lng}}.json${version ? `?v=${version}` : ''}`,
    },
    ns: 'db',
    defaultNS: 'db',
    fallbackNS: 'db',
    debug: false,
    interpolation: { escapeValue: false },
    react: { useSuspense: true }
  });

export default i18n;
