import { useTranslation } from 'react-i18next';
import { FaEnvelope, FaPhone } from 'react-icons/fa';
import { CONTACTS } from '@shared/siteConfig';

export function ContactInfo() {
  const { t } = useTranslation('db');
  const { email, phone } = CONTACTS;

  return (
    <div className="flex flex-col gap-8">
      <a href={`mailto:${email}`} className="flex items-start gap-5 group w-fit">
        <div className="w-14 h-14 rounded-2xl bg-surface border border-borderClient shadow-xs text-textMain flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:text-onAccent group-hover:border-transparent group-hover:-translate-y-1 transition-all duration-300">
          <FaEnvelope className="text-xl" />
        </div>
        <div className="flex flex-col pt-1">
          <span className="text-xs font-bold uppercase tracking-widest text-textSecondary mb-1">Email</span>
          <span className="text-lg sm:text-xl font-bold text-textMain group-hover:text-accent transition-colors">{email}</span>
        </div>
      </a>

      <a href={`tel:${phone.replace(/\s/g, '')}`} className="flex items-start gap-5 group w-fit">
        <div className="w-14 h-14 rounded-2xl bg-surface border border-borderClient shadow-xs text-textMain flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:text-onAccent group-hover:border-transparent group-hover:-translate-y-1 transition-all duration-300">
          <FaPhone className="text-xl" />
        </div>
        <div className="flex flex-col pt-1">
          <span className="text-xs font-bold uppercase tracking-widest text-textSecondary mb-1">{t('profile.labels.phone')}</span>
          <span className="text-lg sm:text-xl font-bold text-textMain group-hover:text-accent transition-colors">{phone}</span>
        </div>
      </a>
    </div>
  );
}
