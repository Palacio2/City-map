import { useTranslation } from 'react-i18next';
import { FiX } from 'react-icons/fi';
import { PHOTO_BUTTON_CLASSES } from '../config/modalStyles';

export const CloseButton = ({ onClose }: { readonly onClose: () => void }) => {
  const { t } = useTranslation('db');
  return (
    <button
      type="button"
      className={PHOTO_BUTTON_CLASSES}
      onClick={onClose}
      aria-label={t('district.actions.close')}
      title={t('district.actions.close')}
    >
      <FiX />
    </button>
  );
};
