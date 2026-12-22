import { useTranslation } from 'react-i18next';
import { FaArrowLeft, FaCheckCircle } from 'react-icons/fa';

interface ForgotPasswordSentProps {
  readonly email: string;
  readonly onBack: () => void;
  readonly onResend: () => void;
}

export const ForgotPasswordSent = ({ email, onBack, onResend }: ForgotPasswordSentProps) => {
  const { t } = useTranslation('db');

  return (
    <div className="flex justify-center items-center min-h-[100dvh] bg-body p-4 sm:p-5">
      <div className="bg-surface rounded-3xl p-8 px-6 sm:p-12 w-full max-w-[480px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-borderClient transition-all duration-300 flex flex-col items-center animate-slideUp">
        <div className="text-center py-4 flex flex-col items-center w-full">
          <FaCheckCircle className="w-20 h-20 text-[var(--success-color,#10b981)] mb-8" />
          <h1 className="text-[1.75rem] font-bold text-textMain m-0 font-heading leading-tight mb-3">
            {t('auth.forgot_password.success_title')}
          </h1>
          <p className="text-[0.95rem] text-textSecondary m-0 leading-relaxed max-w-[300px]">
            {t('auth.forgot_password.success_text')}
          </p>
          <div className="bg-body p-4 rounded-xl my-8 w-full font-bold text-textMain border border-borderClient break-all text-center">
            {email}
          </div>
          <div className="w-full flex flex-col gap-6">
            <button 
              type="button"
              onClick={onBack} 
              className="w-full py-4 bg-textMain text-surface rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-accent hover:shadow-lg hover:-translate-y-0.5 transition-all text-[14px] uppercase tracking-widest font-heading"
            >
              <FaArrowLeft /> {t('auth.forgot_password.back')}
            </button>
            <p className="text-textSecondary text-[0.9rem] m-0 border-t border-borderClient/50 pt-6">
              {t('auth.forgot_password.spam_note')} <span className="mx-2 opacity-50">|</span>
              <button 
                type="button"
                onClick={onResend} 
                className="text-accent bg-transparent border-none font-bold cursor-pointer p-0 transition-colors hover:opacity-80 ml-1"
              >
                {t('auth.forgot_password.resend')}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
