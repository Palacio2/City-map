import { useTranslation } from 'react-i18next';
import { FaSave } from 'react-icons/fa';

interface SaveButtonProps {
  readonly label: string;
  readonly isSaving: boolean;
}

export const SaveButton = ({ label, isSaving }: SaveButtonProps) => {
  const { t } = useTranslation('db');

  return (
    <div className="mt-6 sm:mt-8">
      <button
        type="submit"
        className="w-full flex items-center justify-center gap-2 p-4 sm:p-5 bg-primary text-onAccent border border-transparent rounded-xl font-sans text-[1rem] font-bold transition-all shadow-xs hover:not-disabled:brightness-110 hover:not-disabled:-translate-y-0.5 hover:not-disabled:shadow-md active:not-disabled:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        disabled={isSaving}
      >
        {isSaving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FaSave />}
        {isSaving ? t('profile.actions.saving') : label}
      </button>
    </div>
  );
};
