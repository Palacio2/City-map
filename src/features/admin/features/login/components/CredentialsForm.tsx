import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { ROUTES } from '@shared/routes';

interface CredentialsFormProps {
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function CredentialsForm({
  email,
  setEmail,
  password,
  setPassword,
  loading,
  onSubmit
}: CredentialsFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { t } = useTranslation('db');

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3.5 animate-fadeIn">
      <div className="flex flex-col gap-1">
        <label htmlFor="admin-email" className="text-xs font-bold text-textMuted">
          {t('admin_panel.login.email')}
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-textMuted">
            <FaEnvelope className="text-xs" />
          </div>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="admin@kvartals.com"
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-border text-sm text-textMain placeholder:text-textMuted/60 bg-surface focus:outline-hidden focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all font-medium"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex justify-between items-center">
          <label htmlFor="admin-password" className="text-xs font-bold text-textMuted">
            {t('admin_panel.login.password')}
          </label>
          <Link to={ROUTES.forgotPassword} className="text-xs font-semibold text-primary hover:underline">
            {t('admin_panel.login.forgot')}
          </Link>
        </div>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-textMuted">
            <FaLock className="text-xs" />
          </div>
          <input
            id="admin-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-border text-sm text-textMain placeholder:text-textMuted/60 bg-surface focus:outline-hidden focus:border-primary focus:ring-4 focus:ring-primary/15 transition-all font-medium"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={t(showPassword ? 'auth.actions.hide_password' : 'auth.actions.show_password')}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-textMuted hover:text-primary transition-colors cursor-pointer"
          >
            {showPassword ? <FaEyeSlash className="text-xs" /> : <FaEye className="text-xs" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full mt-2 py-3 px-4 bg-primary hover:bg-primary-hover active:scale-[0.99] text-onAccent font-bold text-sm rounded-xl shadow-md transition-all flex justify-center items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          t('admin_panel.login.sign_in')
        )}
      </button>
    </form>
  );
}
