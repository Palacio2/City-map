import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import SeoMeta from '@/shared/seo/SeoMeta';
import { ContactForm } from '../components/ContactForm';
import { ContactInfo } from '../components/ContactInfo';
import { ContactSuccess } from '../components/ContactSuccess';
import { useContactForm } from '../hooks/useContactForm';

export default function Contacts() {
  const { t } = useTranslation('db');
  const contactForm = useContactForm();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="relative min-h-[calc(100vh-var(--header-height))] w-full bg-body flex flex-col justify-center py-12 lg:py-24 px-5 sm:px-8 overflow-hidden">

      {/* Subtle Ambient Background */}
      <div
        className="absolute inset-0 pointer-events-none z-0 opacity-[0.1] dark:opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle at center, var(--text-main) 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }}
      />
      <div className="absolute top-[-10%] right-[-5%] w-[40vw] h-[40vw] max-w-[600px] max-h-[600px] bg-accent/5 blur-[120px] rounded-full pointer-events-none" />

      <SeoMeta
        title={t('contacts.seo.title')}
        description={t('contacts.seo.desc')}
      />

      <div className="max-w-[1300px] w-full mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">

        {/* Left Column: Typography & Info */}
        <div className="lg:col-span-5 flex flex-col gap-8 lg:gap-12 animate-slide-up-fade">

          <div className="flex flex-col gap-4">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold font-heading tracking-tight text-textMain leading-[1.1]">
              {t('contacts.title')}<span className="text-accent">.</span>
            </h1>
            <p className="text-lg sm:text-xl text-textSecondary font-medium max-w-md leading-relaxed">
              {t('contacts.subtitle')}
            </p>
          </div>

          <ContactInfo />

        </div>

        {/* Right Column: The Form Card */}
        <div className="lg:col-span-7 w-full animate-slide-up-fade" style={{ animationDelay: '0.15s' }}>
          <div className="w-full bg-surface rounded-[2rem] sm:rounded-[2.5rem] border border-borderClient p-6 sm:p-10 lg:p-14 shadow-2xl shadow-black/5 relative overflow-hidden">

            {contactForm.status === 'success' ? (
              <ContactSuccess onSendAnother={contactForm.startNewMessage} />
            ) : (
              <ContactForm contactForm={contactForm} />
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
