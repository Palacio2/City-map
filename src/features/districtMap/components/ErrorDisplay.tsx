import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';

interface ErrorDisplayProps {
  readonly error: Error;
  readonly onRetry: () => void;
}

export const ErrorDisplay = ({ error, onRetry }: ErrorDisplayProps) => {
  const { t } = useTranslation('db');
  return (
    <div className="flex-1 min-h-[300px] md:min-h-[50dvh] bg-surface rounded-xl border border-borderClient flex flex-col items-center justify-center shadow-glass animate-fadeIn p-4 text-center">
      <p className="text-danger font-medium mb-6">{error.message || String(error)}</p>
      <Button variant="primary" onClick={onRetry} className="w-auto px-8">
        {t('district.actions.retry')}
      </Button>
    </div>
  );
};
