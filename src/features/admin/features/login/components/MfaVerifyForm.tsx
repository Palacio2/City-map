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
        <div className="w-10 h-10 bg-[#fbf2eb] dark:bg-[#2b2420] rounded-full flex items-center justify-center mx-auto mb-2 text-[#c25e26] border border-[#f3ded0] dark:border-[#423932]">
          <FaMobileAlt className="text-base" />
        </div>
        <p className="text-sm font-bold text-[#2a2421] dark:text-[#faf7f2]">{t('admin_panel.login.two_factor')}</p>
        <p className="text-[11px] text-[#7d736a] dark:text-[#b8ada2]">{t('admin_panel.login.enter_code')}</p>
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
        className="w-full p-2.5 bg-[#fbf9f5] dark:bg-[#1a1614] border-2 border-[#e2d9cd] dark:border-[#423932] rounded-xl focus:border-[#c25e26] focus:bg-white dark:focus:bg-[#1a1614] text-[#2a2421] dark:text-[#faf7f2] text-center tracking-[8px] text-xl font-bold outline-hidden transition-all"
      />

      <p className="m-0 text-[11px] text-center text-[#61574f] dark:text-[#b8ada2] leading-tight">{t('admin_login.lost_device')}</p>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="flex-1 py-2 bg-white dark:bg-[#2b2420] text-[#524942] dark:text-[#faf7f2] border border-[#d8cec2] dark:border-[#423932] rounded-xl text-xs font-bold hover:brightness-95 cursor-pointer"
        >
          {t('admin_panel.login.back')}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-[2] py-2 bg-[#c25e26] hover:bg-[#aa4e1a] text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
        >
          {loading ? t('admin_panel.login.checking') : t('admin_panel.login.verify')}
        </button>
      </div>
    </form>
  );
}
