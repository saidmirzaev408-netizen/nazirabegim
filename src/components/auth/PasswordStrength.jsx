import { passwordScore } from '../../utils/validation';
import { useLanguage } from '../../context/LanguageContext';

const COLORS = ['bg-red-500', 'bg-red-500', 'bg-amber-500', 'bg-[#3dbaa9]', 'bg-emerald-400'];

/** 4-bar password strength meter shown under the register password field */
export default function PasswordStrength({ password }) {
  const { t } = useLanguage();
  if (!password) return null;
  const score = passwordScore(password);
  const color = COLORS[score];
  const label = t.auth.strengths[score];

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${bar <= score ? color : 'bg-[#2a3833]'}`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-[#9aa8a3]">
        {t.auth.strengthLabel} <span className="font-semibold text-white">{label}</span>
      </p>
    </div>
  );
}
