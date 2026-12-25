import React from 'react';
import { useTranslation } from 'react-i18next';
import { FaMobileAlt } from 'react-icons/fa';

interface MfaVerifyFormProps {
  mfaCode: string;
  setMfaCode: (val: string) => void;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onBack: () => void;
}

export default function MfaVerifyForm({
  mfaCode,
  setMfaCode,
  loading,
  onSubmit,
  onBack
}: MfaVerifyFormProps) {
  const { t } = useTranslation('db');

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="text-center">
        <div className="w-10 h-10 bg-primary-subtle rounded-full flex items-center justify-center mx-auto mb-2 text-primary border border-primary/20">
          <FaMobileAlt className="text-base" />
        </div>
        <p className="text-sm font-bold text-textMain">{t('admin_panel.login.two_factor')}</p>
        <p className="text-xs text-textMuted">{t('admin_panel.login.enter_code')}</p>
      </div>

      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={t('admin_panel.login.six_digit')}
        value={mfaCode}
        onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
        required
        placeholder="000 000"
        maxLength={6}
        autoFocus
        className="w-full p-2.5 bg-main border-2 border-border rounded-xl focus:border-primary focus:bg-surface text-textMain text-center tracking-[8px] text-xl font-bold outline-hidden transition-all"
      />

      <p className="m-0 text-xs text-center text-textMuted leading-tight">{t('admin_login.lost_device')}</p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex-1 py-2 bg-surface text-textMain border border-border rounded-xl text-xs font-bold hover:brightness-95 cursor-pointer"
        >
          {t('admin_panel.login.back')}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-[2] py-2 bg-primary hover:bg-primary-hover text-onAccent rounded-xl text-xs font-bold shadow-sm cursor-pointer"
        >
          {loading ? t('admin_panel.login.checking') : t('admin_panel.login.verify')}
        </button>
      </div>
    </form>
  );
}
