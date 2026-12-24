/**
 * The only list of site languages. A new one needs an entry here, `public/locales/<code>.json`,
 * a column in the `translations` table, and the texts the type checker then asks for.
 */
export const LANGUAGES = ['uk', 'en', 'pl'] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'uk';

export const isLanguage = (value: unknown): value is Language => LANGUAGES.some(language => language === value);

/** An object with one value per language. */
export const byLanguage = <T>(value: (language: Language) => T) =>
  Object.fromEntries(LANGUAGES.map(language => [language, value(language)])) as Record<Language, T>;
