/**
 * Decorative Uzbek-style divider: lines + diamonds + 8-point star (girih).
 * Purely decorative, so it is hidden from screen readers.
 */
export default function Ornament({ className = 'text-brand-gold' }) {
  return (
    <svg viewBox="0 0 200 20" className={`h-5 w-40 ${className}`} aria-hidden="true" focusable="false">
      <line x1="0" y1="10" x2="72" y2="10" stroke="currentColor" strokeWidth="1" />
      <path d="M78 10 L83 5 L88 10 L83 15 Z" fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="93" y="3" width="14" height="14" />
        <rect x="93" y="3" width="14" height="14" transform="rotate(45 100 10)" />
      </g>
      <circle cx="100" cy="10" r="2" fill="currentColor" />
      <path d="M112 10 L117 5 L122 10 L117 15 Z" fill="currentColor" />
      <line x1="128" y1="10" x2="200" y2="10" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Thin ikat-style diamond band used as a section border */
export function IkatBand({ className = '' }) {
  return <div aria-hidden="true" className={`h-3 w-full bg-ikat bg-ikat-size bg-repeat-x ${className}`} />;
}
