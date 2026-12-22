import { useTranslation } from 'react-i18next';
import { FaTimesCircle } from 'react-icons/fa';
import { usePasswordChange } from '../hooks/usePasswordChange';
import { useSheetTransition } from '../hooks/useSheetTransition';
import type { ProfileModalProps } from '../types';
import { FormStatus } from './FormStatus';
import { PasswordField } from './PasswordField';
import { SaveButton } from './SaveButton';
import { SecurityTips } from './SecurityTips';
import { SheetModal } from './SheetModal';

export const PasswordChangeModal = ({ isOpen, onClose }: ProfileModalProps) => {
  const { t } = useTranslation('db');
  const { isVisible, isClosing, close } = useSheetTransition(isOpen, onClose);
  const {
    form,
    onSubmit,
    statusMessage,
    isSaving,
    showPasswords,
    togglePasswordVisibility,
    parsedTips
  } = usePasswordChange(isOpen, close);
  const { errors } = form.formState;

  if (!isVisible) return null;

  return (
    <SheetModal
      isClosing={isClosing}
      onClose={close}
      title={t('profile.password_page.title')}
      heading={t('profile.password_page.form_title')}
      description={t('profile.password_page.form_subtitle')}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5 sm:gap-6 relative z-10" noValidate>
        <input type="text" name="username" autoComplete="username" style={{ display: 'none' }} />

        <FormStatus message={statusMessage} errorIcon={FaTimesCircle} />

        <PasswordField
          id="newPassword"
          label={t('profile.password_page.new_pass')}
          placeholder={t('profile.password_page.placeholders.new')}
          disabled={isSaving}
          error={errors.newPassword?.message}
          isVisible={showPasswords.new}
          onToggleVisibility={() => togglePasswordVisibility('new')}
          {...form.register('newPassword')}
        />
        <PasswordField
          id="confirmPassword"
          label={t('profile.password_page.confirm_pass')}
          placeholder={t('profile.password_page.placeholders.confirm')}
          disabled={isSaving}
          error={errors.confirmPassword?.message}
          isVisible={showPasswords.confirm}
          onToggleVisibility={() => togglePasswordVisibility('confirm')}
          {...form.register('confirmPassword')}
        />

        <SaveButton label={t('profile.actions.change_password')} isSaving={isSaving} />
        <SecurityTips tips={parsedTips} />
      </form>
    </SheetModal>
  );
};
