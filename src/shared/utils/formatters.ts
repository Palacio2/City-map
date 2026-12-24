import { getCrimeRisk } from '@shared/planRules';
const numberFormatCache = new Map<string, Intl.NumberFormat>();
const getNumberFormatter = (locale: string, options?: Intl.NumberFormatOptions) => {
  const cacheKey = `${locale}-${JSON.stringify(options || {})}`;
  if (!numberFormatCache.has(cacheKey)) {
    numberFormatCache.set(cacheKey, new Intl.NumberFormat(locale, options));
  }
  return numberFormatCache.get(cacheKey)!;
};

export interface CurrencyInfo {
  code: string;
  locale: string;
  symbol: string;
}

export const getValue = (obj: Record<string, unknown> | null | undefined, path: string): unknown => {
  if (!obj || !path) return undefined;
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in acc) return (acc as Record<string, unknown>)[part];
    return undefined;
  }, obj);
};

const PLN: CurrencyInfo = { code: 'PLN', locale: 'pl-PL', symbol: 'zł' };
/** A price is shown without a sign: a wrong currency is worse than none. */
const UNKNOWN_CURRENCY: CurrencyInfo = { code: '', locale: 'pl-PL', symbol: '' };

/** Names and codes of countries as the database and the parser write them, in English, Ukrainian and Polish. */
const CURRENCIES: [CurrencyInfo, string[]][] = [
  [PLN, ['pl', 'pln', 'poland', 'polska', 'польща']],
  [{ code: 'UAH', locale: 'uk-UA', symbol: '₴' }, ['ua', 'uah', 'ukraine', 'ukraina', 'україна']],
  [{ code: 'EUR', locale: 'de-DE', symbol: '€' }, [
    'eu', 'eur', 'de', 'germany', 'німеччина', 'niemcy', 'fr', 'france', 'франція', 'francja', 'es', 'spain', 'іспанія', 'hiszpania',
    'it', 'italy', 'італія', 'włochy', 'at', 'austria', 'австрія', 'nl', 'netherlands', 'нідерланди', 'holandia', 'niderlandy',
    'be', 'belgium', 'бельгія', 'belgia', 'pt', 'portugal', 'португалія', 'portugalia', 'ie', 'ireland', 'ірландія', 'irlandia',
    'gr', 'greece', 'греція', 'grecja', 'fi', 'finland', 'фінляндія', 'finlandia', 'sk', 'slovakia', 'словаччина', 'słowacja',
    'si', 'slovenia', 'словенія', 'słowenia', 'ee', 'estonia', 'естонія', 'lv', 'latvia', 'латвія', 'łotwa',
    'lt', 'lithuania', 'литва', 'litwa', 'hr', 'croatia', 'хорватія', 'chorwacja',
  ]],
  [{ code: 'CZK', locale: 'cs-CZ', symbol: 'Kč' }, ['cz', 'czk', 'czechia', 'czech republic', 'чехія', 'czechy']],
  [{ code: 'GBP', locale: 'en-GB', symbol: '£' }, ['uk', 'gb', 'gbp', 'united kingdom', 'велика британія', 'wielka brytania']],
  [{ code: 'USD', locale: 'en-US', symbol: '$' }, ['us', 'usa', 'usd', 'united states', 'сша', 'stany zjednoczone']],
];

export const getCurrencyInfo = (countryName?: string | null): CurrencyInfo => {
  if (!countryName) return PLN;
  const name = countryName.toLowerCase().trim();
  return CURRENCIES.find(([, names]) => names.includes(name))?.[0] ?? UNKNOWN_CURRENCY;
};

export const formatNumber = (value: unknown, locale: string = 'pl-PL'): string => {
  if (typeof value !== 'number' && typeof value !== 'string') return '';
  const num = Number(value);
  if (!Number.isFinite(num) || String(value).trim() === '') return '';
  return getNumberFormatter(locale).format(num);
};

export const formatPrice = (value: unknown, info?: CurrencyInfo): string => {
  if (typeof value !== 'number' && typeof value !== 'string') return '';
  const num = Number(value);
  if (!Number.isFinite(num) || String(value).trim() === '') return '';
  const currency = info ?? PLN;
  if (!currency.code) return getNumberFormatter(currency.locale, { maximumFractionDigits: 0 }).format(num);
  return getNumberFormatter(currency.locale, {
    style: 'currency',
    currency: currency.code,
    maximumFractionDigits: 0
  }).format(num);
};

export const formatDate = (
  value: unknown,
  locale: string = 'uk-UA',
  options?: Intl.DateTimeFormatOptions
): string => {
  if (!value) return '';
  if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(locale, options);
};

export const getCrimeLevelText = (value: number): string => {
  const risk = getCrimeRisk(value);
  if (risk === 'low') return value <= 2 ? 'common.enums.very_low' : 'common.enums.low';
  if (risk === 'medium') return 'common.enums.moderate';
  if (value <= 8) return 'common.enums.high';
  return 'common.enums.very_high';
};

export const formatAirQuality = (value: unknown, t: (key: string) => string): string => {
  if (typeof value !== 'number' && typeof value !== 'string') return '';
  const numValue = Number(value);
  if (!Number.isFinite(numValue) || String(value).trim() === '') return '';
  let aqiEnum = 'medium';
  if (numValue <= 50) aqiEnum = 'good';
  else if (numValue > 100) aqiEnum = 'bad';
  return t(`common.enums.${aqiEnum}`);
};

export const formatTranslatedText = (value: unknown, t: (key: string) => string): string => {
  if (!['string', 'number', 'boolean'].includes(typeof value)) return '';
  const stringVal = String(value);
  const key = `common.enums.${stringVal.toLowerCase()}`;
  const translated = t(key);
  return translated === key ? stringVal : translated;
};
