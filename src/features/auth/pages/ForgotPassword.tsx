import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaEnvelope, FaArrowLeft } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';
import { useGoBack } from '@/shared/hooks/useGoBack';
import { AuthInput } from '../components/AuthInput';
import { ForgotPasswordSent } from '../components/ForgotPasswordSent';
import { useForgotPasswordForm } from '../hooks/useForgotPasswordForm';

export default function ForgotPassword() {
  const { t } = useTranslation('db');
  const { form, onSubmit, globalError, isSubmitted, setIsSubmitted, isLoading } = useForgotPasswordForm();

  const handleBack = useGoBack(ROUTES.login);

  if (isSubmitted) {
    return (
      <ForgotPasswordSent
        email={form.getValues('email')}
        onBack={handleBack}
        onResend={() => setIsSubmitted(false)}
      />
    );
  }

  return (
    <div className="flex justify-center items-center min-h-[calc(100dvh-var(--header-height)-5rem)] sm:p-5">
      <div className="bg-surface rounded-3xl p-8 px-6 sm:p-12 w-full max-w-[480px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-borderClient transition-all duration-300 flex flex-col animate-slideUp">
        <div className="flex flex-col sm:grid sm:grid-cols-[40px_1fr_40px] sm:items-center mb-8 sm:mb-10 gap-4 sm:gap-2">
          <button 
            type="button"
            onClick={handleBack} 
            aria-label={t('auth.forgot_password.back')}
            className="bg-body border border-borderClient text-textSecondary cursor-pointer w-11 h-11 p-0 rounded-full flex items-center justify-center transition-all hover:text-textMain hover:border-accent hover:shadow-md"
          >
            <FaArrowLeft />
          </button>
          <div className="col-start-2 text-center">
            <h1 className="text-[1.75rem] font-bold text-textMain m-0 mb-2 font-heading leading-tight">
              {t('auth.forgot_password.title')}
            </h1>
            <p className="text-[0.95rem] text-textSecondary m-0 leading-relaxed">
              {t('auth.forgot_password.subtitle')}
            </p>
          </div>
        </div>
        
        <form onSubmit={onSubmit} className="flex flex-col gap-6">
          <AuthInput 
            label={t('auth.fields.email')} 
            icon={FaEnvelope} 
            type="email" 
            inputMode="email" 
            blockType="auth" 
            placeholder={t('auth.fields.email_placeholder')} 
            disabled={isLoading} 
            error={form.formState.errors.email?.message} 
            autoComplete="email" {...form.register('email')} 
          />
          {globalError && <span role="alert" className="text-danger text-[0.85rem] mt-[-10px] font-medium">{globalError}</span>}
          
          <button 
            type="submit" 
            className="w-full mt-2 py-4 bg-accent text-onAccent rounded-2xl font-bold flex items-center justify-center font-heading transition-all shadow-md hover:not-disabled:bg-accent-hover hover:not-disabled:shadow-lg hover:not-disabled:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed text-[14px]" 
            disabled={isLoading}
          >
            {isLoading 
              ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> 
              : t('auth.forgot_password.submit')
            }
          </button>
        </form>
        
        <div className="text-center text-textSecondary text-[0.95rem] mt-8 pt-6 border-t border-borderClient/50">
          <p className="m-0">
            {t('auth.login.subtitle')}?{' '}
            <Link to={ROUTES.login} className="text-accent no-underline font-bold transition-opacity hover:opacity-80 ml-1">
              {t('auth.login.submit')}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
