/**
 * ГОЛОВНІ ПЕРЕМИКАЧІ САЙТУ. Сайт і серверні функції читають їх лише звідси.
 *
 * Перейти з безкоштовного режиму на підписки: PAYMENTS_ENABLED = true, заповнити SELLER.address,
 * виконати список у docs/POSTPONED.uk.md, потім випустити сайт і серверні функції разом.
 * `npm run check` не пройде, якщо для вибраного режиму чогось бракує.
 */

/** false: усе безкоштовно для кожного, хто увійшов. true: діють тарифи й оплата через Stripe. */
export const PAYMENTS_ENABLED: boolean = false;

/** Форма «Залиш email» на сторінці тарифів, поки оплату вимкнено. */
export const EMAIL_SIGNUP_ENABLED: boolean = true;

/**
 * Перевірка Cloudflare Turnstile у формі на сторінці контактів. false: від спаму захищають прихована пастка для ботів
 * і ліміти в базі (3 листи на годину з однієї адреси, 200 на весь сайт).
 * Перед true задати VITE_CONTACT_TURNSTILE_SITE_KEY для сайту, CONTACT_TURNSTILE_SECRET_KEY і CONTACT_TURNSTILE_HOSTNAMES
 * для функцій, потім випустити сайт і функцію разом. Без ключів форма нічого не надсилає.
 */
export const CONTACT_CAPTCHA_ENABLED: boolean = false;

/**
 * Ціни оренди з Otodom. false: парсер їх не збирає, а сайт, фільтри й AI не показують. Уже зібрані цифри лишаються в базі.
 * Правила Otodom забороняють показувати їхні дані на інших сайтах, тож на вимогу Otodom вимкнути й випустити сайт із функціями.
 */
export const RENT_PRICES_ENABLED: boolean = true;

/** Поля, яких відвідувачі зараз не бачать. Дані мерії вже показані як населення й площа району. */
export const HIDDEN_FIELDS: readonly string[] = ['registered_population', 'official_area_sqm', ...(RENT_PRICES_ENABLED ? [] : ['average_rent_price'])];

/** Кнопка входу через Google. Спершу ввімкнути Google у Supabase (Authentication, Sign In / Providers), інакше вхід не працює. */
export const GOOGLE_LOGIN_ENABLED: boolean = false;

/**
 * Оцінка категорії «Безпека». false: її не показують ні сайт, ні PDF, ні AI, і вона не входить у середню оцінку району.
 * База рахує її лише з кількості поліцейських відділків і камер, без даних про злочинність. Самі ці кількості видно завжди.
 * Щоб повернути: true, потім випустити сайт і серверні функції разом.
 */
export const SAFETY_RATING_ENABLED: boolean = false;

/** Категорії (групи полів), оцінку яких відвідувачі зараз не бачать. */
export const HIDDEN_RATINGS: readonly string[] = SAFETY_RATING_ENABLED ? [] : ['security'];

/** Дата чинної редакції умов і політики. Змінити разом із текстом: тоді люди погодяться на нову редакцію. */
export const LEGAL_VERSION: string = '2026-12-24';

/** Адреса сайту без косої риски в кінці. Після купівлі домену змінити тут і в public/sitemap.xml та robots.txt. */
export const SITE_URL: string = 'https://city-map-alpha.vercel.app';

/** Показуються на сторінці контактів і в юридичних текстах. */
export const CONTACTS = {
  email: 'youworkday@gmail.com',
  phone: '+48 698 991 398',
} as const;

/** Хто надає послугу. Адреса обов'язкова перед увімкненням оплати; домашню тут не вказувати без рішення власника. */
export const SELLER: { readonly name: string; readonly address: string } = {
  name: 'Oleh Zaviiskyi',
  address: '',
};
