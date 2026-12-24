import { useTranslation } from 'react-i18next';

/** The outline of the district list while it loads, so that nothing jumps when the data arrives. */
export const DistrictsSkeleton = ({ title }: { readonly title: string }) => {
  const { t } = useTranslation('db');
  return (
    <div role="status" className="flex-1 w-full min-w-0 min-h-[calc(100dvh-var(--header-height))] lg:min-h-0 lg:h-[calc(100dvh-var(--header-height)-40px)] overflow-hidden sm:bg-surface sm:rounded-2xl md:rounded-3xl sm:p-5 md:p-6 sm:border border-borderClient">
      <span className="sr-only">{t('district.status.loading')}</span>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 sm:mb-4 pb-2.5 sm:pb-3.5 sm:border-b border-borderClient">
        <h1 className="text-textMain font-heading text-2xl font-bold tracking-tight m-0">{title}</h1>
        <div aria-hidden="true" className="h-[23px] sm:h-[26px] w-32 rounded-full bg-hover animate-pulse" />
      </div>
      <div aria-hidden="true" className="animate-pulse p-0.5 sm:p-1">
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
