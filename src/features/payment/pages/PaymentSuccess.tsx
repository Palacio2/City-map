import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@shared/routes';
import { usePaymentResult } from '../hooks/usePaymentResult';
import type { PaymentResult } from '../types';

export default function PaymentSuccess() {
  const { t } = useTranslation('db');
  const result = usePaymentResult();
  const messages: Record<PaymentResult, string> = {
    login: t('payment.checkout.login', {
      defaultValue: 'Увійдіть в акаунт, з якого здійснювали оплату, щоб перевірити результат.',
    }),
    unverified: t('payment.checkout.unverified', {
      defaultValue: 'Не вдалося підтвердити оплату. Перевірте підписку у своєму профілі.',
    }),
    loading: t('payment.status.loading'),
    ready: t('payment.checkout.ready'),
    confirmed: t('payment.checkout.confirmed', {
      defaultValue: 'Оплату підтверджено. Доступ оновиться після синхронізації підписки.',
    }),
    pending: t('payment.checkout.pending', {
      defaultValue: 'Оплату ще не підтверджено. Перевірте її стан у своєму профілі.',
    }),
  };
  return (
    <main className='min-h-screen pt-28 px-4 flex justify-center bg-body'>
      <section className='ui-glass-panel p-8 max-w-xl h-fit'>
        <h1 className='ui-heading-1'>
          {t('payment.checkout.result', { defaultValue: 'Результат оплати' })}
        </h1>
        <p role='status'>{messages[result]}</p>
        <Link to={result === 'login' ? ROUTES.login : ROUTES.profile} className='ui-button-primary mt-6'>
          {t('payment.checkout.profile', { defaultValue: 'Перейти до акаунта' })}
        </Link>
      </section>
    </main>
  );
}
