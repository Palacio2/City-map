import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';

/** Compact error state for blocks inside the district modals. */
export const LoadError = ({ onRetry }: { readonly onRetry: () => void }) => {
  const { t } = useTranslation('db');
  return (
    <div role="alert" className="w-full h-full flex flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="m-0 text-danger font-medium">{t('common.error')}</p>
      <Button variant="primary" onClick={onRetry} className="w-auto px-8">
        {t('district.actions.retry')}
      </Button>
    </div>
  );
};
