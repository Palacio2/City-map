import { useTranslation } from 'react-i18next';
import { FiHeart } from 'react-icons/fi';
import { AiFillHeart } from 'react-icons/ai';
import { PHOTO_BUTTON_CLASSES } from '../config/modalStyles';

interface FavoriteButtonProps {
  readonly isFavorite: boolean;
  readonly onToggle: () => void;
}

export const FavoriteButton = ({ isFavorite, onToggle }: FavoriteButtonProps) => {
  const { t } = useTranslation('db');
  const label = isFavorite ? t('district.actions.remove_favorite') : t('district.actions.add_favorite');

  return (
    <button
      type="button"
      className={`${PHOTO_BUTTON_CLASSES} ${isFavorite ? '!bg-white !border-white !text-danger [&>svg]:fill-danger [&>svg]:stroke-danger [&>svg]:stroke-0 [&>svg]:drop-shadow-none' : ''}`}
      onClick={onToggle}
      aria-label={label}
      title={label}
    >
      {isFavorite ? <AiFillHeart /> : <FiHeart />}
    </button>
  );
};
