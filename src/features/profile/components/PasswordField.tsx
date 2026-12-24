import { forwardRef, type InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { FaEye, FaEyeSlash, FaLock } from 'react-icons/fa';

interface PasswordFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly id: string;
  readonly label: string;
  readonly error?: string;
  readonly isVisible: boolean;
  readonly onToggleVisibility: () => void;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ id, label, error, isVisible, onToggleVisibility, ...inputProps }, ref) => {
    const { t } = useTranslation('db');
    return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex items-center gap-2 font-semibold text-textMain text-[0.9rem] font-sans ml-1">
        <FaLock className="text-primary opacity-80 text-[0.9rem]" />
        {label}
      </label>
      <div className="relative flex items-center w-full">
        <input
          ref={ref}
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          type={isVisible ? 'text' : 'password'}
          className={`w-full p-4 pr-12 bg-black/5 dark:bg-black/20 border border-transparent rounded-xl text-textMain font-sans text-[1rem] transition-all focus:outline-hidden focus:ring-2 focus:ring-primary/20 disabled:opacity-60 disabled:cursor-not-allowed ${error ? 'border-danger focus:border-danger' : 'focus:border-primary hover:border-border'}`}
          autoComplete="new-password"
          {...inputProps}
        />
        <button
          type="button"
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none text-textSecondary cursor-pointer p-2 flex items-center justify-center transition-all hover:text-textMain hover:scale-110"
          onClick={onToggleVisibility}
          aria-label={t(isVisible ? 'auth.actions.hide_password' : 'auth.actions.show_password')}
        >
          {isVisible ? <FaEyeSlash className="text-lg" /> : <FaEye className="text-lg" />}
        </button>
      </div>
      {error && <span id={`${id}-error`} role="alert" className="text-danger text-[0.85rem] font-medium ml-1">{error}</span>}
    </div>
    );
  }
);

PasswordField.displayName = 'PasswordField';
