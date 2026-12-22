import { useTranslation } from 'react-i18next';
import { FaUser, FaEnvelope, FaPhone, FaExclamationTriangle } from 'react-icons/fa';
import { PhoneInput } from '@/shared/ui/PhoneInput';
import { useProfileEdit } from '../hooks/useProfileEdit';
import { useSheetTransition } from '../hooks/useSheetTransition';
import type { ProfileModalProps } from '../types';
import { FormStatus } from './FormStatus';
import { SaveButton } from './SaveButton';
import { SheetModal } from './SheetModal';

export const ProfileEditModal = ({ isOpen, onClose }: ProfileModalProps) => {
  const { t } = useTranslation('db');
  const { isVisible, isClosing, close } = useSheetTransition(isOpen, onClose);
  const { form, onSubmit, statusMessage, isSaving, originalEmail } = useProfileEdit(isOpen, close);

  const currentEmail = form.watch('email');
  const currentPhone = form.watch('phone') || '';

  if (!isVisible) return null;

  return (
    <SheetModal
      isClosing={isClosing}
      onClose={close}
      title={t('profile.edit_page.title')}
      heading={t('profile.edit_page.main_info')}
      description={t('profile.edit_page.enter_data')}
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5 sm:gap-6 relative z-10" noValidate>
        <FormStatus message={statusMessage} errorIcon={FaExclamationTriangle} />

        <div className="flex flex-col gap-2">
          <label htmlFor="name" className="flex items-center gap-2 font-semibold text-textMain text-[0.9rem] font-sans ml-1">
            <FaUser className="text-primary opacity-80" /> {t('profile.labels.full_name')} <span className="text-danger">*</span>
          </label>
          <input
            id="name" 
            type="text" 
            className={`w-full p-4 bg-black/5 dark:bg-black/20 border border-transparent rounded-xl text-textMain font-sans text-[1rem] transition-all focus:outline-hidden focus:ring-2 focus:ring-primary/20 disabled:opacity-60 disabled:cursor-not-allowed ${form.formState.errors.name ? 'border-danger focus:border-danger' : 'focus:border-primary hover:border-border'}`}
            placeholder={t('profile.edit_page.placeholders.name')} 
            disabled={isSaving} 
            maxLength={30}
            {...form.register('name')}
          />
          {form.formState.errors.name && (
            <span className="text-danger text-[0.85rem] font-medium ml-1">{form.formState.errors.name.message}</span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className="flex items-center gap-2 font-semibold text-textMain text-[0.9rem] font-sans ml-1">
            <FaEnvelope className="text-primary opacity-80" /> {t('profile.labels.email')} <span className="text-danger">*</span>
          </label>
          <input
            id="email" 
            type="email" 
            className={`w-full p-4 bg-black/5 dark:bg-black/20 border border-transparent rounded-xl text-textMain font-sans text-[1rem] transition-all focus:outline-hidden focus:ring-2 focus:ring-primary/20 disabled:opacity-60 disabled:cursor-not-allowed ${form.formState.errors.email ? 'border-danger focus:border-danger' : 'focus:border-primary hover:border-border'}`}
            placeholder={t('profile.edit_page.placeholders.email')} 
            disabled={isSaving} 
            maxLength={60}
            {...form.register('email')}
          />
          {form.formState.errors.email && (
            <span className="text-danger text-[0.85rem] font-medium ml-1">{form.formState.errors.email.message}</span>
          )}
          {currentEmail !== originalEmail && !form.formState.errors.email && (
            <div className="bg-warning/10 border border-warning/20 rounded-xl p-4 flex items-start gap-3 mt-1 text-[0.9rem] text-warning" role="note">
              <FaExclamationTriangle className="shrink-0 mt-0.5" />
              <span className="leading-snug">{t('profile.edit_page.email_warning')}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="phone" className="flex items-center gap-2 font-semibold text-textMain text-[0.9rem] font-sans ml-1">
            <FaPhone className="text-primary opacity-80" /> {t('profile.labels.phone')}
          </label>
          <div className="phone-input-wrapper">
            <PhoneInput
              value={currentPhone}
              onChange={(val) => form.setValue('phone', val)}
              disabled={isSaving}
            />
          </div>
        </div>

        <SaveButton label={t('profile.actions.save')} isSaving={isSaving} />
      </form>
    </SheetModal>
  );
};
