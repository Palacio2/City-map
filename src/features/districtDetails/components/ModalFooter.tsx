import { useTranslation } from 'react-i18next';
import { Button } from '@/shared/ui/Button';

export const ModalFooter = ({ onClose }: { readonly onClose: () => void }) => {
  const { t } = useTranslation('db');
  return (
    <div className="hidden sm:flex p-4 md:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-borderClient bg-surface justify-end rounded-b-none sm:rounded-b-3xl md:rounded-b-[var(--ui-radius-lg)]">
      <Button variant="outlineDanger" onClick={onClose} className="w-full md:w-auto px-8 transition-all duration-300">
        {t('district.actions.close')}
      </Button>
    </div>
  );
};
