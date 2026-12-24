// Texts and look of the letters Supabase Auth sends. Build: npm run build:emails, see docs/EMAILS.uk.md.
// The letters are Go templates (html/template): it removes HTML comments and escapes every value.
// A person's name is never shown: anybody can register a stranger's address with an advertisement as the name.
import { LANGUAGES } from '../../shared/languages.ts';
import { ROUTES } from '../../shared/routes.ts';
import { CONTACTS, SITE_URL } from '../../shared/siteConfig.ts';

/** Accounts without a saved language get English, like visitors of the site whose language is unknown. */
const FALLBACK_LANGUAGE = 'en';
const CONFIRM = '{{ .ConfirmationURL }}';
const WRITE_US = `mailto:${CONTACTS.email}`;
const RECOVER = `${SITE_URL}${ROUTES.forgotPassword}`;
const account = '<strong>{{ .Email }}</strong>';

const LETTERS = {
  confirmation: {
    href: CONFIRM,
    uk: {
      subject: 'Підтвердьте пошту для KVARTAL',
      title: 'Залишився один крок',
      text: `Підтвердьте адресу ${account}, і акаунт запрацює: можна буде порівнювати райони, зберігати обрані та дивитися їх на карті.`,
      button: 'Підтвердити пошту',
      note: 'Не реєструвалися в KVARTAL? Просто не зважайте на цей лист.',
    },
    pl: {
      subject: 'Potwierdź adres e-mail w KVARTAL',
      title: 'Został jeden krok',
      text: `Potwierdź adres ${account}, a konto zacznie działać: możesz porównywać dzielnice, zapisywać ulubione i oglądać je na mapie.`,
      button: 'Potwierdź e-mail',
      note: 'To nie Twoja rejestracja w KVARTAL? Po prostu zignoruj tę wiadomość.',
    },
    en: {
      subject: 'Confirm your email for KVARTAL',
      title: 'One step left',
      text: `Confirm ${account} and your account is ready: compare districts, save favourites and see them on the map.`,
      button: 'Confirm email',
      note: 'Didn’t sign up for KVARTAL? Simply ignore this email.',
    },
  },
  recovery: {
    href: CONFIRM,
    uk: {
      subject: 'Новий пароль для KVARTAL',
      title: 'Створіть новий пароль',
      text: `Ми отримали запит на зміну пароля для ${account}. Натисніть кнопку, щоб придумати новий.`,
      button: 'Змінити пароль',
      note: 'Не просили про це? Нічого не робіть: ваш пароль залишиться тим самим.',
    },
    pl: {
      subject: 'Nowe hasło do KVARTAL',
      title: 'Ustaw nowe hasło',
      text: `Otrzymaliśmy prośbę o zmianę hasła do konta ${account}. Kliknij przycisk, aby ustawić nowe.`,
      button: 'Zmień hasło',
      note: 'To nie Twoja prośba? Nic nie rób: hasło pozostanie bez zmian.',
    },
    en: {
      subject: 'New password for KVARTAL',
      title: 'Set a new password',
      text: `We received a request to change the password for ${account}. Press the button to choose a new one.`,
      button: 'Change password',
      note: 'Didn’t ask for this? Do nothing: your password stays the same.',
    },
  },
  email_change: {
    href: CONFIRM,
    uk: {
      subject: 'Підтвердьте зміну пошти в KVARTAL',
      title: 'Підтвердьте зміну пошти',
      text: `Пошта вашого акаунта зміниться з ${account} на <strong>{{ .NewEmail }}</strong>. Для безпеки ми надсилаємо лист на обидві адреси: підтвердьте зміну в кожному з них.`,
      button: 'Підтвердити зміну',
      note: `Не просили про це? Не натискайте кнопку й <a href="${RECOVER}" style="color:#046c4e">змініть пароль</a>.`,
    },
    pl: {
      subject: 'Potwierdź zmianę adresu e-mail w KVARTAL',
      title: 'Potwierdź zmianę adresu',
      text: `Adres e-mail Twojego konta zmieni się z ${account} na <strong>{{ .NewEmail }}</strong>. Dla bezpieczeństwa wysyłamy wiadomość na oba adresy: potwierdź zmianę w każdej z nich.`,
      button: 'Potwierdź zmianę',
      note: `To nie Twoja prośba? Nie klikaj przycisku i <a href="${RECOVER}" style="color:#046c4e">zmień hasło</a>.`,
    },
    en: {
      subject: 'Confirm your new email for KVARTAL',
      title: 'Confirm the email change',
      text: `Your account email will change from ${account} to <strong>{{ .NewEmail }}</strong>. To keep you safe we write to both addresses: confirm the change in each email.`,
      button: 'Confirm change',
      note: `Didn’t ask for this? Don’t press the button and <a href="${RECOVER}" style="color:#046c4e">change your password</a>.`,
    },
  },
  password_changed_notification: {
    href: RECOVER,
    uk: {
      subject: 'Пароль у KVARTAL змінено',
      title: 'Пароль змінено',
      text: `Пароль акаунта ${account} щойно змінено. Якщо це зробили ви, усе гаразд, лист можна закрити.`,
      button: 'Це не я, відновити доступ',
      note: `Не вдається увійти? Напишіть нам: <a href="${WRITE_US}" style="color:#046c4e">${CONTACTS.email}</a>.`,
    },
    pl: {
      subject: 'Hasło w KVARTAL zostało zmienione',
      title: 'Hasło zostało zmienione',
      text: `Hasło do konta ${account} zostało właśnie zmienione. Jeśli to Ty, wszystko w porządku i możesz zamknąć tę wiadomość.`,
      button: 'To nie ja, odzyskaj dostęp',
      note: `Nie możesz się zalogować? Napisz do nas: <a href="${WRITE_US}" style="color:#046c4e">${CONTACTS.email}</a>.`,
    },
    en: {
      subject: 'Your KVARTAL password was changed',
      title: 'Password changed',
      text: `The password for ${account} has just been changed. If it was you, all is well and you can close this email.`,
      button: 'It wasn’t me, recover access',
      note: `Can’t sign in? Write to us: <a href="${WRITE_US}" style="color:#046c4e">${CONTACTS.email}</a>.`,
    },
  },
  email_changed_notification: {
    href: WRITE_US,
    uk: {
      subject: 'Пошту в KVARTAL змінено',
      title: 'Пошту змінено',
      text: `Пошту акаунта змінено з <strong>{{ .OldEmail }}</strong> на ${account}. Тепер входьте з новою адресою.`,
      button: 'Це не я, написати нам',
      note: 'Якщо це зробили ви, усе гаразд, лист можна закрити.',
    },
    pl: {
      subject: 'Adres e-mail w KVARTAL został zmieniony',
      title: 'Adres e-mail został zmieniony',
      text: `Adres e-mail konta zmieniono z <strong>{{ .OldEmail }}</strong> na ${account}. Od teraz loguj się nowym adresem.`,
      button: 'To nie ja, napisz do nas',
      note: 'Jeśli to Ty, wszystko w porządku i możesz zamknąć tę wiadomość.',
    },
    en: {
      subject: 'Your KVARTAL email was changed',
      title: 'Email changed',
      text: `Your account email was changed from <strong>{{ .OldEmail }}</strong> to ${account}. Sign in with the new address from now on.`,
      button: 'It wasn’t me, write to us',
      note: 'If it was you, all is well and you can close this email.',
    },
  },
  mfa_factor_enrolled_notification: {
    href: WRITE_US,
    uk: {
      subject: 'Вхід із кодом у KVARTAL увімкнено',
      title: 'Вхід із кодом увімкнено',
      text: `До акаунта ${account} додано застосунок із кодами. Тепер для входу потрібні пароль і код із застосунку.`,
      button: 'Це не я, написати нам',
      note: 'Якщо це зробили ви, усе гаразд. Не видаляйте застосунок із кодами: без нього не увійти.',
    },
    pl: {
      subject: 'Logowanie z kodem w KVARTAL włączone',
      title: 'Logowanie z kodem włączone',
      text: `Do konta ${account} dodano aplikację z kodami. Teraz do logowania potrzebne są hasło i kod z aplikacji.`,
      button: 'To nie ja, napisz do nas',
      note: 'Jeśli to Ty, wszystko w porządku. Nie usuwaj aplikacji z kodami: bez niej nie zalogujesz się.',
    },
    en: {
      subject: 'Sign-in codes are on for KVARTAL',
      title: 'Sign-in codes are on',
      text: `An authenticator app was added to ${account}. Signing in now takes your password and a code from the app.`,
      button: 'It wasn’t me, write to us',
      note: 'If it was you, all is well. Keep the authenticator app: you can’t sign in without it.',
    },
  },
  mfa_factor_unenrolled_notification: {
    href: WRITE_US,
    uk: {
      subject: 'Вхід із кодом у KVARTAL вимкнено',
      title: 'Вхід із кодом вимкнено',
      text: `Від акаунта ${account} від’єднано застосунок із кодами. Коди з нього більше не діють.`,
      button: 'Це не я, написати нам',
      note: 'Якщо це зробили ви, усе гаразд, лист можна закрити.',
    },
    pl: {
      subject: 'Logowanie z kodem w KVARTAL wyłączone',
      title: 'Logowanie z kodem wyłączone',
      text: `Od konta ${account} odłączono aplikację z kodami. Kody z niej już nie działają.`,
      button: 'To nie ja, napisz do nas',
      note: 'Jeśli to Ty, wszystko w porządku i możesz zamknąć tę wiadomość.',
    },
    en: {
      subject: 'Sign-in codes are off for KVARTAL',
      title: 'Sign-in codes are off',
      text: `The authenticator app was removed from ${account}. Its codes no longer work.`,
      button: 'It wasn’t me, write to us',
      note: 'If it was you, all is well and you can close this email.',
    },
  },
};

// "One hour" repeats Email OTP Expiration (3600 seconds) in Supabase, Sign In / Providers, Email.
const FOOTER = {
  uk: { once: 'Посилання діє годину й лише один раз. Якщо кнопка не працює, скопіюйте адресу в браузер:', about: 'Карта й порівняння районів міста', help: 'Питання?' },
  pl: { once: 'Link działa przez godzinę i tylko raz. Jeśli przycisk nie działa, skopiuj adres do przeglądarki:', about: 'Mapa i porównanie dzielnic miasta', help: 'Pytania?' },
  en: { once: 'The link works for one hour and only once. If the button doesn’t work, copy this address into your browser:', about: 'Map and comparison of city districts', help: 'Questions?' },
};

const HEADING = "'Lora',Georgia,'Times New Roman',serif";
const BODY = "'Manrope','Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** One branch per language; `value` returns the text of one language. */
function perLanguage(value) {
  const [first, ...others] = LANGUAGES.filter(language => language !== FALLBACK_LANGUAGE);
  return `{{ if eq .Data.locale "${first}" }}${value(first)}${others.map(language =>
    `{{ else if eq .Data.locale "${language}" }}${value(language)}`).join('')}{{ else }}${value(FALLBACK_LANGUAGE)}{{ end }}`;
}

const content = (letter, language) => {
  const { title, text, button, note } = letter[language];
  const { once } = FOOTER[language];
  return `
<div lang="${language}">
<h1 class="ink" style="margin:0 0 16px;font-family:${HEADING};font-size:28px;line-height:1.25;font-weight:700;color:#121820">${title}</h1>
<p class="soft" style="margin:0 0 28px;font-size:16px;line-height:1.6;color:#5a6578;word-break:break-word">${text}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="#046c4e" style="border-radius:14px;background:#046c4e">
<a href="${letter.href}" style="display:inline-block;padding:16px 30px;font-size:16px;line-height:1.25;font-weight:700;color:#ffffff;text-decoration:none;border-radius:14px">${button}</a>
</td></tr></table>
<p class="soft" style="margin:28px 0 0;font-size:14px;line-height:1.6;color:#5a6578">${note}</p>${letter.href === CONFIRM ? `
<p class="soft line" style="margin:24px 0 0;padding-top:20px;border-top:1px solid #e2e5e8;font-size:12px;line-height:1.6;color:#5a6578">${once}<br><a class="link" href="${CONFIRM}" style="color:#046c4e;word-break:break-all">${CONFIRM}</a></p>` : ''}
</div>`;
};

const footer = language => `${FOOTER[language].about}. ${FOOTER[language].help} <a class="link" href="${WRITE_US}" style="color:#046c4e">${CONTACTS.email}</a>`;

const page = letter => `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>KVARTAL</title>
<style>
@media (max-width:480px){.pad{padding:28px 22px 30px!important}.outer{padding:0 0 24px!important}.card{border-radius:0!important;border-left:0!important;border-right:0!important}}
@media (prefers-color-scheme:dark){.back{background:#0f172a!important}.card{background:#1e293b!important;border-color:#334155!important}.ink,.soft strong{color:#f0f6fc!important}.soft{color:#a8b3c0!important}.line{border-color:#334155!important}.link,.soft a{color:#34d399!important}}
</style>
</head>
<body class="back" style="margin:0;padding:0;background:#f4f5f6">
<table role="presentation" class="back" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f5f6"><tr><td class="outer" align="center" style="padding:32px 16px">
<table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border:1px solid #e2e5e8;border-radius:20px;border-collapse:separate;overflow:hidden">
<tr><td bgcolor="#111820" style="background:#111820;line-height:0"><a href="${SITE_URL}" style="text-decoration:none"><img src="${SITE_URL}/email/header.png" width="560" alt="KVARTAL." style="display:block;width:100%;height:auto;border:0;font-family:${HEADING};font-size:26px;line-height:96px;font-weight:700;color:#ffffff;text-align:center"></a></td></tr>
<tr><td class="pad" align="left" style="padding:40px 44px 44px;font-family:${BODY}">${perLanguage(language => content(letter, language))}
</td></tr>
</table>
<p class="soft" style="margin:22px 16px 0;font-family:${BODY};font-size:12px;line-height:1.6;color:#5a6578">${perLanguage(footer)}</p>
</td></tr></table>
</body>
</html>
`;

/** Supabase name of the letter, its subject and its HTML. */
export const AUTH_EMAILS = Object.entries(LETTERS).map(([name, letter]) => ({
  name,
  subject: perLanguage(language => letter[language].subject),
  html: page(letter),
}));
