import { useTranslation } from 'react-i18next';

export const LocationHero = () => {
  const { t } = useTranslation('db');

  return (
    <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 animate-slideUp flex flex-col items-center px-5 sm:px-0">
      {/* Main Title */}
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-textMain font-heading leading-tight mb-3">
        {t('country.title')}
      </h1>

      {/* Subtitle */}
      <p className="text-textSecondary text-base sm:text-lg font-medium leading-relaxed max-w-lg text-balance mb-0">
        {t('country.subtitle')}
      </p>
    </div>
  );
};
