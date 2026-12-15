import { ChevronDown, UtensilsCrossed, CalendarCheck, Star } from 'lucide-react';
import medallion from '../assets/medallion.svg';
import { unsplash } from '../data/images';
import { useLanguage } from '../context/LanguageContext';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-screen items-center overflow-hidden"
    >
      {/* Background photo */}
      <img
        src={unsplash('photo-1517248135467-4c7edcad34c4', 1920)}
        alt="Warmly lit dining hall of Nazirabegim restaurant"
        fetchpriority="high"
        className="absolute inset-0 -z-30 h-full w-full object-cover"
      />
      {/* Colour overlay + suzani texture for readability and brand feel */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-gradient-to-br from-brand-brown/90 via-brand-green/75 to-brand-brown/90" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-suzani-light" />

      {/* Rotating decorative medallion */}
      <img
        src={medallion}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-1/2 -z-10 hidden w-[36rem] -translate-y-1/2 animate-spin-slow opacity-20 md:block"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-24 sm:px-6 sm:pt-32 lg:px-8">
        <div className="max-w-3xl">
          <p
            className="mb-4 inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-brown/40 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-gold-light backdrop-blur sm:mb-6 sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.25em]"
          >
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {t.hero.badge}
          </p>

          <h1
            id="hero-title"
            className="animate-fade-up font-serif text-4xl font-bold leading-[1.08] text-brand-cream sm:text-6xl lg:text-8xl"
            style={{ animationDelay: '150ms' }}
          >
            Nazirabegim
          </h1>

          <p
            className="mt-4 max-w-xl animate-fade-up text-base leading-relaxed text-brand-cream/85 sm:mt-6 sm:text-xl"
            style={{ animationDelay: '300ms' }}
          >
            {t.hero.desc}
          </p>

          <div className="mt-7 flex animate-fade-up flex-col gap-3 sm:mt-10 sm:flex-row sm:gap-4" style={{ animationDelay: '450ms' }}>
            <a href="#menu" className="btn-gold px-6 py-3.5 text-sm sm:px-8 sm:py-4 sm:text-base">
              <UtensilsCrossed className="h-5 w-5" aria-hidden="true" />
              {t.hero.viewMenu}
            </a>
            <a href="#reservation" className="btn-outline-light px-6 py-3.5 text-sm sm:px-8 sm:py-4 sm:text-base">
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
              {t.hero.bookTable}
            </a>
          </div>

          {/* Quick highlights */}
          <dl
            className="mt-10 grid max-w-lg animate-fade-up grid-cols-3 gap-3 border-t border-brand-cream/20 pt-6 sm:mt-14 sm:gap-6 sm:pt-8"
            style={{ animationDelay: '600ms' }}
          >
            {[
              ['4.9', t.hero.statRating],
              ['80+', t.hero.statDishes],
              ['7/7', t.hero.statOpen],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-serif text-2xl font-bold text-brand-gold-light sm:text-3xl">{value}</dd>
                <dd className="mt-0.5 text-[10px] uppercase tracking-wider text-brand-cream/70 sm:mt-1 sm:text-xs">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Scroll hint */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce rounded-full border border-brand-cream/40 p-2 text-brand-cream transition-colors hover:bg-brand-cream/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      >
        <ChevronDown className="h-5 w-5" aria-hidden="true" />
      </a>
    </section>
  );
}

