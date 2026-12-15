import { useId } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const RAY_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

/** Reusable golden sun-orbit emblem icon */
export function BrandIcon({ className = 'h-11 w-11' }) {
  const uid = useId();
  const goldId = `${uid}-gold`;
  const orbId = `${uid}-orb`;

  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id={orbId} cx="38%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </radialGradient>
      </defs>

      <circle cx="32" cy="32" r="30.5" fill="#0b0f0e" stroke={`url(#${goldId})`} strokeWidth="1.5" />

      {/* 12 golden sun/gear rays */}
      <g fill={`url(#${goldId})`}>
        {RAY_ANGLES.map((deg) => (
          <rect key={deg} x="30.2" y="7" width="3.6" height="7" rx="0.8" transform={`rotate(${deg} 32 32)`} />
        ))}
      </g>

      {/* Main golden ring + inner highlight arc */}
      <circle cx="32" cy="32" r="15.5" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.4" />
      <path d="M21.5 34 A11 11 0 0 1 41.5 26" fill="none" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />

      {/* Center golden sphere */}
      <circle cx="32" cy="32" r="5.2" fill={`url(#${orbId})`} />

      {/* Sweeping tilted orbit ring */}
      <ellipse
        cx="32"
        cy="34"
        rx="24.5"
        ry="7.2"
        transform="rotate(-32 32 34)"
        fill="none"
        stroke={`url(#${goldId})`}
        strokeWidth="2.6"
      />
    </svg>
  );
}

/**
 * Nazirabegim logo: golden emblem + wordmark.
 * `variant="light"` is used on dark backgrounds (hero, footer).
 */
export default function Logo({ variant = 'dark', className = '' }) {
  const { t } = useLanguage();
  const textColor = variant === 'light' ? 'text-brand-cream' : 'text-brand-green';

  return (
    <span className={`inline-flex shrink-0 items-center gap-2 sm:gap-2.5 ${className}`}>
      <BrandIcon className="h-8 w-8 sm:h-10 sm:w-10" />
      <span className="flex flex-col leading-none">
        <span className={`whitespace-nowrap font-serif text-base font-bold tracking-wide sm:text-xl ${textColor}`}>
          Nazirabegim
        </span>
        <span className="mt-0.5 whitespace-nowrap text-[7.5px] font-semibold uppercase tracking-[0.14em] text-brand-gold sm:mt-1 sm:text-[9px] sm:tracking-[0.22em]">
          {t.taglineShort}
        </span>
      </span>
    </span>
  );
}
