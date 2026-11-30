import { useState } from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';
import AuthInput from './AuthInput';
import Checkbox from './Checkbox';
import PasswordStrength from './PasswordStrength';
import { Link } from '../../router';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatUzPhone, validateRegister } from '../../utils/validation';

const INITIAL = { name: '', phone: '', email: '', password: '', confirmPassword: '', terms: false };

export default function RegisterForm({ onSuccess }) {
  const { register } = useAuth();
  const { lang, t } = useLanguage();
  const [values, setValues] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showTerms, setShowTerms] = useState(false);

  const errors = validateRegister(values, lang);
  const errorFor = (field) => (touched[field] || submitted ? errors[field] : undefined);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let next = type === 'checkbox' ? checked : value;
    if (name === 'phone') next = formatUzPhone(value);
    setValues((v) => ({ ...v, [name]: next }));
    setServerError('');
  };

  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    const invalid = Object.keys(errors);
    if (invalid.length) {
      document.getElementById(`reg-${invalid[0]}`)?.focus();
      return;
    }

    setLoading(true);
    try {
      const user = await register(values);
      onSuccess(user);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Common props for each text field
  const field = (name) => ({
    id: `reg-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    error: errorFor(name),
  });

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {serverError && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          {serverError}
        </div>
      )}

      <AuthInput label={t.auth.name} autoComplete="name" {...field('name')} />

      <AuthInput label={t.auth.phone} type="tel" inputMode="tel" autoComplete="tel" placeholder="+998 90 123 45 67" {...field('phone')} />

      <AuthInput label={t.auth.email} type="email" autoComplete="email" optional {...field('email')} />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <AuthInput label={t.auth.password} type="password" autoComplete="new-password" {...field('password')} />
          <PasswordStrength password={values.password} />
        </div>
        <AuthInput label={t.auth.confirmPassword} type="password" autoComplete="new-password" {...field('confirmPassword')} />
      </div>

      <div>
        <Checkbox id="reg-terms" name="terms" checked={values.terms} onChange={handleChange} error={submitted ? errors.terms : undefined}>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault(); // don't toggle the checkbox when opening the terms
              setShowTerms((s) => !s);
            }}
            aria-expanded={showTerms}
            aria-controls="terms-text"
            className="rounded font-medium text-[#3dbaa9] underline decoration-1 underline-offset-4 hover:text-[#5fd3c1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9]"
          >
            {t.auth.termsLink}
          </button>{' '}
          {t.auth.termsAgree}
        </Checkbox>

        {showTerms && (
          <div id="terms-text" className="mt-3 animate-fade-in rounded-xl border border-[#25322e] bg-[#151f1c] p-4 text-sm leading-relaxed text-[#9aa8a3]">
            {t.auth.termsBody}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#3dbaa9] text-base font-semibold text-[#0c1412] transition-all duration-200 hover:bg-[#5fd3c1] hover:shadow-lg hover:shadow-[#3dbaa9]/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1412] active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
      >
        {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
        {loading ? t.auth.creating : t.auth.registerBtn}
      </button>

      <p className="text-center text-[15px] text-[#9aa8a3]">
        {t.auth.haveAccount}{' '}
        <Link to="/login" className="font-semibold text-[#3dbaa9] underline decoration-1 underline-offset-4 hover:text-[#5fd3c1]">
          {t.auth.loginLink}
        </Link>
      </p>
    </form>
  );
}
