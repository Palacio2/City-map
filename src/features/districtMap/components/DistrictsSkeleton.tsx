import { useTranslation } from 'react-i18next';

/** The outline of the district list while it loads, so that nothing jumps when the data arrives. */
export const DistrictsSkeleton = () => {
  const { t } = useTranslation('db');
  return (
    <div role="status" className="flex-1 w-full min-w-0 bg-surface sm:rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-6 border-y sm:border-x border-borderClient animate-fadeIn">
      <span className="sr-only">{t('district.status.loading')}</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-7 w-48 max-w-full rounded-lg bg-hover mb-6" />
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3 lg:gap-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="rounded-xl sm:rounded-2xl border border-borderClient overflow-hidden">
              <div className="aspect-[16/10] bg-hover" />
              <div className="p-3 sm:p-4 flex flex-col gap-3">
                <div className="h-5 w-2/3 rounded bg-hover" />
                <div className="h-7 rounded-lg bg-hover" />
                <div className="h-7 rounded-lg bg-hover" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
