import { useTranslation } from 'react-i18next';
import { FaCheckCircle } from 'react-icons/fa';

export function ContactSuccess({ onSendAnother }: { readonly onSendAnother: () => void }) {
  const { t } = useTranslation('db');

  return (
    <div className="flex flex-col items-center justify-center text-center py-16 gap-6 h-full animate-slideUp">
      <div className="w-24 h-24 rounded-full bg-success/10 text-success flex items-center justify-center text-5xl mb-2">
        <FaCheckCircle />
      </div>
      <h2 className="text-3xl sm:text-4xl font-bold font-heading text-textMain">
        {t('contacts.success.title') || 'Повідомлення надіслано!'}
      </h2>
      <p className="text-textSecondary text-lg max-w-md">
        {t('contacts.success.desc') || 'Дякуємо за звернення. Ми зв\'яжемося з вами найближчим часом.'}
      </p>
      <button
        onClick={onSendAnother}
        className="mt-6 px-8 py-4 bg-body border border-borderClient text-textMain rounded-2xl font-bold uppercase tracking-widest text-sm hover:bg-borderClient transition-colors active:scale-95"
      >
        {t('contacts.buttons.send_another') || 'Надіслати ще'}
      </button>
    </div>
  );
}
