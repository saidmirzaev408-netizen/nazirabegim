import { useState } from 'react';
import { AlertCircle, Info, Loader2 } from 'lucide-react';
import AuthInput from './AuthInput';
import Checkbox from './Checkbox';
import { Link, navigate } from '../../router';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { CONTACT_INFO } from '../../data/siteData';
import { formatUzPhone, looksLikePhone, validateLogin } from '../../utils/validation';
import { isAdminIdentifier, unlockAdminSession, verifyAdminCredentials } from '../../utils/adminAuth';
import { isStaffIdentifier, unlockStaffSession, verifyStaffCredentials } from '../../utils/staffAuth';

export default function LoginForm({ onSuccess }) {
  const { login } = useAuth();
  const { lang, t } = useLanguage();
  const [values, setValues] = useState({ identifier: '', password: '', remember: true });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showForgot, setShowForgot] = useState(false);

  // Errors derived from values; shown after blur or a submit attempt
  const errors = validateLogin(values, lang);
  const errorFor = (field) => (touched[field] || submitted ? errors[field] : undefined);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let next = type === 'checkbox' ? checked : value;
    // Auto-format phone numbers, leave e-mails untouched
    if (name === 'identifier' && looksLikePhone(value)) next = formatUzPhone(value);
    setValues((v) => ({ ...v, [name]: next }));
    setServerError('');
  };

  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    const invalid = Object.keys(errors);
    if (invalid.length) {
      document.getElementById(`login-${invalid[0]}`)?.focus();
      return;
    }

    setLoading(true);
    try {
      // Check if signing in with Admin credentials (default: admin / admin123)
      if (isAdminIdentifier(values.identifier)) {
        if (verifyAdminCredentials(values.identifier, values.password)) {
          unlockAdminSession();
          navigate('/admin');
          setTimeout(() => {
            if (window.location.pathname !== '/admin') {
              window.location.assign('/admin');
            }
          }, 120);
          return;
        }
        throw new Error(
          lang === 'ru'
            ? 'Неверный пароль администратора.'
            : lang === 'en'
              ? 'Incorrect admin password.'
              : 'Admin paroli notoʻgʻri.',
        );
      }

      // Check if signing in with Staff credentials (default: ishchi / ishchi123)
      if (isStaffIdentifier(values.identifier)) {
        if (verifyStaffCredentials(values.identifier, values.password)) {
          unlockStaffSession();
          navigate('/staff');
          setTimeout(() => {
            if (window.location.pathname !== '/staff') {
              window.location.assign('/staff');
            }
          }, 120);
          return;
        }
        throw new Error(
          lang === 'ru'
            ? 'Неверный пароль сотрудника.'
            : lang === 'en'
              ? 'Incorrect staff password.'
              : 'Xodim paroli notoʻgʻri.',
        );
      }

      const user = await login(values);
      onSuccess(user);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {serverError && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      )}

      <AuthInput
        id="login-identifier"
        name="identifier"
        label={t.auth.identifier}
        placeholder="+998 90 123 45 67"
        autoComplete="username"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={values.identifier}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errorFor('identifier')}
      />

      <AuthInput
        id="login-password"
        name="password"
        type="password"
        label={t.auth.password}
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={values.password}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errorFor('password')}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Checkbox id="login-remember" name="remember" checked={values.remember} onChange={handleChange}>
          {t.auth.remember}
        </Checkbox>
        <button
          type="button"
          onClick={() => setShowForgot((s) => !s)}
          aria-expanded={showForgot}
          aria-controls="forgot-info"
          className="rounded text-[15px] font-medium text-[#3dbaa9] underline decoration-1 underline-offset-4 hover:text-[#5fd3c1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9]"
        >
          {t.auth.forgot}
        </button>
      </div>

      {showForgot && (
        <p id="forgot-info" className="flex animate-fade-in items-start gap-3 rounded-xl border border-[#25322e] bg-[#151f1c] p-4 text-sm text-[#9aa8a3]">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#3dbaa9]" aria-hidden="true" />
          <span>
            {t.auth.forgotInfo}{' '}
            <a href={CONTACT_INFO.phoneHref} className="font-semibold text-white hover:text-[#3dbaa9]">
              {CONTACT_INFO.phone}
            </a>
          </span>
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#3dbaa9] text-base font-semibold text-[#0c1412] transition-all duration-200 hover:bg-[#5fd3c1] hover:shadow-lg hover:shadow-[#3dbaa9]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1412] active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
      >
        {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
        {loading ? t.auth.loggingIn : t.auth.loginBtn}
      </button>

      <p className="text-center text-[15px] text-[#9aa8a3]">
        {t.auth.noAccount}{' '}
        <Link
          to="/register"
          className="font-semibold text-[#3dbaa9] underline decoration-1 underline-offset-4 hover:text-[#5fd3c1]"
        >
          {t.auth.registerLink}
        </Link>
      </p>
    </form>
  );
}
