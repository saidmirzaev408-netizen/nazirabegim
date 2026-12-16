import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import StarRating from './ui/StarRating';
import useMediaQuery from '../hooks/useMediaQuery';
import { REVIEWS } from '../data/siteData';
import { REVIEW_TRANSLATIONS } from '../data/contentTranslations';
import { useLanguage } from '../context/LanguageContext';

const AUTOPLAY_MS = 6000;

export default function Reviews() {
  const { lang, t } = useLanguage();
  const localizedReviews = REVIEWS.map((r) => ({
    ...r,
    ...(REVIEW_TRANSLATIONS[lang]?.[r.id] ?? {}),
  }));
  // Responsive slides per view: 1 on mobile, 2 on tablet, 3 on desktop
  const isLg = useMediaQuery('(min-width: 1024px)');
  const isMd = useMediaQuery('(min-width: 768px)');
  const prefersReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const perView = isLg ? 3 : isMd ? 2 : 1;
  const maxIndex = Math.max(REVIEWS.length - perView, 0);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  // Keep index valid when the number of visible slides changes (e.g. on resize)
  useEffect(() => {
    setIndex((i) => Math.min(i, maxIndex));
  }, [maxIndex]);

  // Wrap-around navigation
  const next = useCallback(() => setIndex((i) => (i >= maxIndex ? 0 : i + 1)), [maxIndex]);
  const prev = useCallback(() => setIndex((i) => (i <= 0 ? maxIndex : i - 1)), [maxIndex]);

  // Autoplay – paused on hover/focus and disabled for reduced-motion users
  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [paused, prefersReducedMotion, next]);

  // Touch swipe support
  const onTouchStart = (e) => (touchStartX.current = e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 50) (delta < 0 ? next : prev)();
    touchStartX.current = null;
  };

  const arrowBtn =
    'inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-cream/30 text-brand-cream transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-gold hover:bg-brand-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:h-12 sm:w-12';

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="relative scroll-mt-20 overflow-hidden bg-brand-green py-14 sm:py-20 lg:py-28"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-suzani-light" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="reviews-title"
          eyebrow={t.reviews.eyebrow}
          title={t.reviews.title}
          subtitle={t.reviews.subtitle}
          light
        />

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Guest reviews"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="overflow-hidden">
            <ul
              className="flex transition-transform duration-700 ease-out"
              style={{ transform: `translateX(-${index * (100 / perView)}%)` }}
            >
              {localizedReviews.map((review, i) => {
                const visible = i >= index && i < index + perView;
                return (
                  <li
                    key={review.id}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`${i + 1} of ${REVIEWS.length}`}
                    aria-hidden={!visible}
                    className="shrink-0 px-1.5 sm:px-3"
                    style={{ flexBasis: `${100 / perView}%` }}
                  >
                    <figure className="flex h-full flex-col rounded-2xl bg-brand-cream-light p-5 shadow-card transition-transform duration-300 hover:-translate-y-1 sm:rounded-3xl sm:p-7">
                      <div className="mb-5 flex items-center justify-between">
                        <StarRating rating={review.rating} />
                        <Quote className="h-9 w-9 text-brand-gold/30" aria-hidden="true" />
                      </div>
                      <blockquote className="flex-1 text-base leading-relaxed text-stone-700">
                        <p>“{review.text}”</p>
                      </blockquote>
                      <figcaption className="mt-6 flex items-center gap-4 border-t border-brand-cream pt-5">
                        {/* Initials avatar */}
                        <span
                          aria-hidden="true"
                          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-green font-serif text-lg font-bold text-brand-gold-light"
                        >
                          {review.name
                            .split(' ')
                            .map((part) => part[0])
                            .join('')}
                        </span>
                        <span>
                          <span className="block font-semibold text-brand-brown">{review.name}</span>
                          <span className="block text-sm text-stone-500">
                            {review.location} · {review.date}
                          </span>
                        </span>
                      </figcaption>
                    </figure>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Controls */}
          <div className="mt-7 flex items-center justify-center gap-4 sm:mt-10 sm:gap-6">
            <button type="button" onClick={prev} aria-label="Previous review" className={arrowBtn}>
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: maxIndex + 1 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={index === i ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${
                    index === i ? 'w-8 bg-brand-gold' : 'w-2.5 bg-brand-cream/40 hover:bg-brand-cream/70'
                  }`}
                />
              ))}
            </div>

            <button type="button" onClick={next} aria-label="Next review" className={arrowBtn}>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

