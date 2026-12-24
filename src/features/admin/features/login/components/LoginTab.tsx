import { useTranslation } from 'react-i18next';
import { FaShieldAlt } from 'react-icons/fa';
import CredentialsForm from './CredentialsForm';
import MfaSetupForm from './MfaSetupForm';
import MfaVerifyForm from './MfaVerifyForm';
import { useAdminAuth } from '../hooks/useAdminAuth';

/** Visitors see only the form: nothing about the project is requested or shown before sign-in. */
export default function LoginTab() {
  const { t } = useTranslation('db');
  const {
    step,
    email,
    setEmail,
    password,
    setPassword,
    mfaCode,
    setMfaCode,
    qrCodeUrl,
    secret,
    loading,
    error,
    handleLoginSubmit,
    handleMfaSubmit,
    handleRestart
  } = useAdminAuth();

  return (
    <div className="fixed top-16 bottom-0 left-0 right-0 z-30 flex items-center justify-center p-4 sm:p-6 overflow-y-auto font-sans bg-[#e5e0d8] dark:bg-[#14110f]">
        <div className="relative z-10 w-full max-w-[360px] sm:max-w-[380px] bg-white/90 dark:bg-[#1f1a17]/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#ece4d9]/80 dark:border-[#38312c] transition-all duration-300">
          <div className="mx-auto w-11 h-11 bg-[#fbf2eb] dark:bg-[#2b2420] border border-[#f3ded0] dark:border-[#423932] rounded-2xl flex items-center justify-center mb-4 text-[#c25e26] shadow-inner">
            <FaShieldAlt className="text-lg" />
          </div>

          <div className="text-center mb-5">
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-[#2a2421] dark:text-[#faf7f2] mb-1 tracking-tight">
              {t('admin_panel.login.title')}
            </h1>
            <p className="text-xs text-[#7d736a] dark:text-[#a69c92] font-medium">
              {t('admin_panel.login.subtitle')}
            </p>
          </div>

          {error && (
            <div role="alert" className="bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/40 text-xs p-2.5 rounded-xl mb-4 font-semibold text-center">
              {error}
            </div>
          )}

          <div className="transition-all duration-300">
            {step === 'credentials' && (
              <CredentialsForm
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                loading={loading}
                onSubmit={handleLoginSubmit}
              />
            )}
            {step === 'mfa_setup' && (
              <MfaSetupForm
                qrCodeUrl={qrCodeUrl}
                secret={secret}
                mfaCode={mfaCode}
                setMfaCode={setMfaCode}
                loading={loading}
                onSubmit={handleMfaSubmit}
                onCancel={handleRestart}
              />
            )}
            {step === 'mfa_verify' && (
              <MfaVerifyForm
                mfaCode={mfaCode}
                setMfaCode={setMfaCode}
                loading={loading}
                onSubmit={handleMfaSubmit}
                onBack={handleRestart}
              />
            )}
          </div>
        </div>
    </div>
  );
}
