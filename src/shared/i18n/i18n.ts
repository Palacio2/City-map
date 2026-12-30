import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { isLanguage, LANGUAGES } from '@shared/languages';
import { textFiles } from './textFiles';

// Owned here, not by page metadata: several routes render no SeoMeta.
i18n.on('languageChanged', language => { document.documentElement.lang = language; });

i18n
  .use(textFiles)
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
    ns: 'db',
    defaultNS: 'db',
    // Loaded only by the admin panel (AdminPanel.tsx).
    fallbackNS: 'admin',
    debug: false,
    interpolation: { escapeValue: false },
    react: { useSuspense: true }
  });

export default i18n;
