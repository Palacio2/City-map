import { useTranslation } from 'react-i18next';
import { FiMessageCircle } from 'react-icons/fi';
import { PHOTO_BUTTON_CLASSES } from '../config/modalStyles';

export const CommentButton = ({ onClick }: { readonly onClick: () => void }) => {
  const { t } = useTranslation('db');
  return (
    <button
      type="button"
      className={PHOTO_BUTTON_CLASSES}
      onClick={onClick}
      aria-label={t('district.actions.comments')}
      title={t('district.actions.comments')}
    >
      <FiMessageCircle />
    </button>
  );
};
