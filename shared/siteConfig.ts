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
