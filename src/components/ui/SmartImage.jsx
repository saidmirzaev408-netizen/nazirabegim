import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

/**
 * <img> with lazy loading and a graceful branded fallback if the image fails to load.
 */
export default function SmartImage({ src, alt, className = '', loading = 'lazy', ...rest }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-brand-green bg-suzani-light ${className}`}
      >
        <UtensilsCrossed className="h-10 w-10 text-brand-gold" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}

