import Ornament from './Ornament';
import Reveal from './Reveal';

/**
 * Consistent section heading: small eyebrow text, H2 title, ornament and subtitle.
 * `light` switches colours for dark backgrounds.
 */
export default function SectionHeading({ id, eyebrow, title, subtitle, light = false, align = 'center' }) {
  const alignment = align === 'center' ? 'mx-auto items-center text-center' : 'items-start text-left';

  return (
    <Reveal className={`mb-12 flex max-w-2xl flex-col gap-3 md:mb-16 ${alignment}`}>
      <span className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-gold">{eyebrow}</span>
      <h2
        id={id}
        className={`text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl ${
          light ? 'text-brand-cream' : 'text-brand-green'
        }`}
      >
        {title}
      </h2>
      <Ornament />
      {subtitle && (
        <p className={`text-base leading-relaxed sm:text-lg ${light ? 'text-brand-cream/80' : 'text-stone-600'}`}>
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}

