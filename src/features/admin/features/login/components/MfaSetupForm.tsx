import React from 'react';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { FaQrcode } from 'react-icons/fa';

interface MfaSetupFormProps {
  qrCodeUrl: string | null;
  secret: string | null;
  mfaCode: string;
  setMfaCode: (val: string) => void;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}

export default function MfaSetupForm({
  qrCodeUrl,
  secret,
  mfaCode,
  setMfaCode,
  loading,
  onSubmit,
  onCancel
}: MfaSetupFormProps) {
  const { t } = useTranslation('db');

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="text-center p-3.5 bg-main rounded-2xl border border-dashed border-border">
        <div className="flex items-center justify-center gap-1.5 mb-2 text-primary font-bold text-xs">
          <FaQrcode /> {t('admin_panel.login.scan_qr')}
        </div>
        <div className="bg-white p-2 inline-block rounded-xl shadow-xs border border-border">
          {qrCodeUrl && <QRCodeSVG value={qrCodeUrl} size={130} />}
        </div>
        <p className="text-xs text-textMuted mt-2 leading-tight">
          {t('admin_panel.login.scan_desc')}
        </p>
        {secret && (
          <p className="text-xs text-textMuted mt-2 leading-tight">
            {t('admin_panel.login.secret_key')}
            <code className="block mt-1 font-bold break-all select-all">{secret}</code>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="admin-mfa-code" className="text-xs font-bold text-center text-textMuted">
          {t('admin_panel.login.six_digit')}
        </label>
        <input
          id="admin-mfa-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          value={mfaCode}
          onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ''))}
          required
          placeholder="000 000"
          maxLength={6}
          className="w-full p-2.5 bg-main border-2 border-border rounded-xl focus:border-primary focus:bg-surface text-textMain text-center tracking-[6px] text-lg font-bold outline-hidden transition-all"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="flex-1 py-2 bg-surface text-textMain border border-border rounded-xl text-xs font-bold hover:brightness-95 cursor-pointer"
        >
          {t('admin_panel.login.cancel')}
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-[2] py-2 bg-primary hover:bg-primary-hover text-onAccent rounded-xl text-xs font-bold shadow-sm cursor-pointer"
        >
          {loading ? t('admin_panel.login.verifying') : t('admin_panel.login.confirm')}
        </button>
      </div>
    </form>
  );
}
