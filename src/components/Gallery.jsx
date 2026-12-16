import { useCallback, useRef, useState } from 'react';
import { Expand } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import SmartImage from './ui/SmartImage';
import Lightbox from './Lightbox';
import { GALLERY_IMAGES } from '../data/siteData';
import { GALLERY_TRANSLATIONS } from '../data/contentTranslations';
import { useLanguage } from '../context/LanguageContext';

export default function Gallery() {
  const { lang, t } = useLanguage();
  const localizedImages = GALLERY_IMAGES.map((img) => ({
    ...img,
    alt: GALLERY_TRANSLATIONS[lang]?.[img.id] ?? img.alt,
  }));
  // Index of the image open in the lightbox, or null when closed
  const [activeIndex, setActiveIndex] = useState(null);
  // Remember which thumbnail opened the lightbox so focus can return to it
  const triggerRefs = useRef([]);

  const total = GALLERY_IMAGES.length;

  const lastOpened = useRef(null);

  const open = (i) => {
    lastOpened.current = i;
    setActiveIndex(i);
  };
  const close = useCallback(() => {
    setActiveIndex(null);
    // Restore focus to the thumbnail that opened the lightbox (accessibility)
    requestAnimationFrame(() => triggerRefs.current[lastOpened.current]?.focus());
  }, []);
  // Wrap around at both ends
  const prev = useCallback(() => setActiveIndex((i) => (i - 1 + total) % total), [total]);
  const next = useCallback(() => setActiveIndex((i) => (i + 1) % total), [total]);

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="scroll-mt-20 bg-brand-cream-light py-14 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="gallery-title"
          eyebrow={t.gallery.eyebrow}
          title={t.gallery.title}
          subtitle={t.gallery.subtitle}
        />

        {/* Bento grid: crisp 2-col on mobile, 2 tablet, 4 desktop */}
        <ul className="grid auto-rows-[155px] grid-cols-2 gap-2.5 sm:auto-rows-[220px] sm:gap-4 lg:grid-cols-4">
          {localizedImages.map((img, i) => (
            <Reveal as="li" key={img.id} delay={(i % 4) * 100} className={img.span}>
              <button
                ref={(el) => (triggerRefs.current[i] = el)}
                type="button"
                onClick={() => open(i)}
                aria-label={`Open image: ${img.alt}`}
                className="group relative block h-full w-full overflow-hidden rounded-2xl shadow-card focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold sm:rounded-3xl"
              >
                <SmartImage
                  src={img.src}
                  alt={img.alt}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <span className="absolute inset-0 flex items-end bg-gradient-to-t from-brand-brown/80 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="flex w-full items-center justify-between gap-3 text-left text-sm font-medium text-brand-cream">
                    {img.alt}
                    <Expand className="h-5 w-5 shrink-0 text-brand-gold-light" aria-hidden="true" />
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </ul>
      </div>

      {activeIndex !== null && (
        <Lightbox images={localizedImages} index={activeIndex} onClose={close} onPrev={prev} onNext={next} />
      )}
    </section>
  );
}
