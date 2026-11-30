import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Dark-theme input used on the auth pages.
 * For type="password" it renders a Show / Hide toggle in the active language.
 */
export default function AuthInput({ id, label, type = 'text', error, optional = false, className = '', ...props }) {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-white">
        {label}
        {optional && <span className="font-normal text-[#9aa8a3]"> {t.auth.optional}</span>}
      </label>

      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`h-14 w-full rounded-xl border bg-[#151f1c] px-4 text-[15px] text-white placeholder:text-[#9aa8a3]/60 transition-colors duration-200 focus:outline-none focus:ring-2 ${
            isPassword ? 'pr-28' : ''
          } ${
            error
              ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/25'
              : 'border-[#25322e] hover:border-[#2a3833] focus:border-[#3dbaa9] focus:ring-[#3dbaa9]/25'
          }`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-controls={id}
            aria-pressed={visible}
            aria-label={visible ? t.auth.hide : t.auth.show}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded px-1 text-sm font-semibold text-[#3dbaa9] underline decoration-1 underline-offset-4 transition-colors hover:text-[#5fd3c1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9]"
          >
            {visible ? t.auth.hide : t.auth.show}
          </button>
        )}
      </div>

      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
