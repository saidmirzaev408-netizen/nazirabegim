import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Search, X, Layers, Navigation, ZoomIn, ZoomOut, Maximize2, Minimize2, ExternalLink } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import { BrandIcon } from './ui/Logo';
import { CONTACT_INFO, SOCIAL_LINKS, WORKING_HOURS } from '../data/siteData';
import { SITE_TEXT } from '../data/contentTranslations';
import { useLanguage } from '../context/LanguageContext';

const MAP_UI = {
  uz: {
    placeholder: 'Manzil yoki joy nomini qidiring… (masalan, Quvasoy, Fargʻona)',
    searchBtn: 'Qidirish',
    map: 'Xarita HD',
    satellite: 'Sputnik',
    google: 'Google',
    route: 'Yoʻnalish',
  },
  ru: {
    placeholder: 'Поиск адреса или места… (например, Кувасай, Фергана)',
    searchBtn: 'Найти',
    map: 'Карта HD',
    satellite: 'Спутник',
    google: 'Google',
    route: 'Маршрут',
  },
  en: {
    placeholder: 'Search address or place… (e.g. Quvasoy, Fergana)',
    searchBtn: 'Search',
    map: 'Map HD',
    satellite: 'Satellite',
    google: 'Google',
    route: 'Directions',
  },
};

const QUICK_PLACES = [
  { label: 'Nazirabegim (Quvasoy)', query: CONTACT_INFO.mapQuery, lat: 40.293627, lng: 71.987609, zoom: 17 },
  { label: 'Quvasoy markazi', query: 'Quvasoy, Fergana Region, Uzbekistan', lat: 40.2981, lng: 71.9792, zoom: 15 },
  { label: 'Fargʻona', query: 'Fergana, Uzbekistan', lat: 40.3842, lng: 71.7843, zoom: 13 },
  { label: 'Margʻilon', query: 'Margilan, Uzbekistan', lat: 40.4711, lng: 71.7246, zoom: 13 },
];

export default function Contact() {
  const [searchInput, setSearchInput] = useState('');
  const [selectedPlace, setSelectedPlace] = useState(QUICK_PLACES[0]);
  const [customSearch, setCustomSearch] = useState('');
  const [mapType, setMapType] = useState('yandex'); // 'yandex' (crisp vector HD) | 'yandex-sat' (HD satellite) | 'google'
  const [zoom, setZoom] = useState(17);
  const [expanded, setExpanded] = useState(false);
  const { lang, t } = useLanguage();

  const site = SITE_TEXT[lang] ?? SITE_TEXT.en;
  const mapUi = MAP_UI[lang] ?? MAP_UI.en;

  const hoursList = [
    { days: site.weekdays, hours: WORKING_HOURS[0].hours },
    { days: site.weekends, hours: WORKING_HOURS[1].hours },
  ];

  const yandexLang = lang === 'en' ? 'en_US' : lang === 'uz' ? 'uz_UZ' : 'ru_RU';
  const mapSrc = (() => {
    if (mapType === 'google') {
      const q = customSearch || selectedPlace.query;
      return `https://www.google.com/maps?q=${encodeURIComponent(q)}&t=m&z=${zoom}&hl=${lang}&output=embed`;
    }
    const layer = mapType === 'yandex-sat' ? 'sat%2Cskl' : 'map';
    if (customSearch) {
      return `https://yandex.uz/map-widget/v1/?text=${encodeURIComponent(customSearch)}&z=${zoom}&l=${layer}&lang=${yandexLang}`;
    }
    const { lat, lng } = selectedPlace;
    return `https://yandex.uz/map-widget/v1/?ll=${lng}%2C${lat}&z=${zoom}&pt=${lng},${lat},pm2rdl&l=${layer}&lang=${yandexLang}`;
  })();

  const handleMapSearch = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;
    setCustomSearch(q);
  };

  const handleQuickSelect = (place) => {
    setSelectedPlace(place);
    setCustomSearch('');
    setZoom(place.zoom);
    setSearchInput(place.label.startsWith('Nazirabegim') ? '' : place.label);
  };

  const cards = [
    { icon: MapPin, title: t.contact.address, content: <address className="not-italic">{site.address}</address> },
    {
      icon: Phone,
      title: t.contact.phone,
      content: (
        <a href={CONTACT_INFO.phoneHref} className="hover:text-brand-gold">
          {CONTACT_INFO.phone}
        </a>
      ),
    },
    {
      icon: Mail,
      title: t.contact.email,
      content: (
        <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-brand-gold">
          {CONTACT_INFO.email}
        </a>
      ),
    },
    {
      icon: Clock,
      title: t.contact.hours,
      content: (
        <ul>
          {hoursList.map(({ days, hours }) => (
            <li key={days}>
              {days}: <span className="font-medium text-brand-brown">{hours}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 bg-brand-cream-light py-14 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="contact-title"
          eyebrow={t.contact.eyebrow}
          title={t.contact.title}
          subtitle={t.contact.subtitle}
        />

        <div className="grid gap-8 lg:grid-cols-5">
          <div className="flex flex-col gap-4 lg:col-span-2">
            {cards.map(({ icon: Icon, title, content }, i) => (
              <Reveal
                key={title}
                delay={i * 100}
                className="group flex gap-4 rounded-3xl border border-brand-cream bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-cream text-brand-green transition-colors duration-300 group-hover:bg-brand-green group-hover:text-brand-gold-light">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="text-sm leading-relaxed text-stone-600">
                  <h3 className="mb-1 font-sans text-base font-semibold text-brand-green">{title}</h3>
                  {content}
                </div>
              </Reveal>
            ))}

            <Reveal delay={400} className="rounded-3xl bg-brand-green bg-suzani-light p-5">
              <h3 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider text-brand-gold-light">
                {t.contact.follow}
              </h3>
              <ul className="flex gap-3">
                {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Nazirabegim on ${label} (opens in a new tab)`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-brand-cream transition-all duration-300 hover:-translate-y-1 hover:bg-brand-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Interactive HD Google Map with Zerkalniy Search Bar, Zoom & Fullscreen */}
          <Reveal
            className={`flex flex-col overflow-hidden bg-white shadow-card transition-all ${expanded
                ? 'fixed inset-4 z-[80] rounded-3xl border-4 border-brand-gold/60 shadow-2xl'
                : 'min-h-[420px] rounded-3xl border-4 border-white sm:min-h-[520px] sm:rounded-[2rem] lg:col-span-3'
              }`}
          >
            {/* Top dark-emerald zerkalniy search bar */}
            <div className="relative overflow-hidden bg-[#0f3d21]/95 bg-gradient-to-r from-[#14532d]/95 via-[#0e3c20]/90 to-[#092815]/95 p-4 text-brand-cream">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-35" />

              <div className="relative z-10 space-y-3">
                <form onSubmit={handleMapSearch} className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-gold-light"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={mapUi.placeholder}
                      aria-label={mapUi.placeholder}
                      className="h-11 w-full rounded-full border border-white/25 bg-white/10 pl-10 pr-9 text-sm text-white placeholder:text-brand-cream/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-md focus:border-brand-gold-light focus:bg-white/15 focus:outline-none"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          setCustomSearch('');
                          setSelectedPlace(QUICK_PLACES[0]);
                          setZoom(QUICK_PLACES[0].zoom);
                        }}
                        aria-label="Clear search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-brand-cream/70 hover:text-white"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <button type="submit" className="btn-gold h-11 shrink-0 px-5 py-0 text-xs sm:text-sm">
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    {mapUi.searchBtn}
                  </button>
                </form>

                {/* Quick places + Map / Satellite switch */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {QUICK_PLACES.map((place) => {
                      const active = !customSearch && selectedPlace.label === place.label;
                      return (
                        <button
                          key={place.label}
                          type="button"
                          onClick={() => handleQuickSelect(place)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${active
                              ? 'bg-brand-gold text-white shadow'
                              : 'border border-white/20 bg-white/10 text-brand-cream/85 hover:bg-white/20 hover:text-white'
                            }`}
                        >
                          {place.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Zoom + Map / HD Satellite + Fullscreen controls */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="inline-flex items-center rounded-full border border-white/20 bg-black/25 p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.max(12, z - 1))}
                        aria-label="Zoom out"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-brand-cream/85 hover:bg-white/15 hover:text-white"
                      >
                        <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="px-1.5 font-mono text-[11px] font-bold text-brand-gold-light">{zoom}x</span>
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.min(20, z + 1))}
                        aria-label="Zoom in"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-brand-cream/85 hover:bg-white/15 hover:text-white"
                      >
                        <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="inline-flex items-center rounded-full border border-white/20 bg-black/25 p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setMapType('yandex')}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold transition-all sm:px-3 ${mapType === 'yandex' ? 'bg-white text-brand-green shadow-sm' : 'text-brand-cream/80 hover:text-white'
                          }`}
                      >
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        {mapUi.map}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapType('yandex-sat')}
                        className={`rounded-full px-2.5 py-1 font-semibold transition-all sm:px-3 ${mapType === 'yandex-sat' ? 'bg-white text-brand-green shadow-sm' : 'text-brand-cream/80 hover:text-white'
                          }`}
                      >
                        {mapUi.satellite}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapType('google')}
                        className={`rounded-full px-2.5 py-1 font-semibold transition-all sm:px-3 ${mapType === 'google' ? 'bg-white text-brand-green shadow-sm' : 'text-brand-cream/80 hover:text-white'
                          }`}
                      >
                        {mapUi.google}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpanded((v) => !v)}
                      aria-label={expanded ? 'Minimize map' : 'Expand map'}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-brand-cream transition-colors hover:bg-brand-gold hover:text-white"
                    >
                      {expanded ? (
                        <Minimize2 className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive HD Map + Floating Nazirabegim Location Card */}
            <div className="relative flex flex-1 flex-col">
              <iframe
                key={mapSrc}
                title={`Map showing ${customSearch || selectedPlace.label}`}
                src={mapSrc}
                className="min-h-[380px] w-full flex-1 border-0 sm:min-h-[420px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />

              {/* Floating Nazirabegim glass location pill */}
              <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-end justify-between gap-2 sm:inset-x-4 sm:bottom-4">
                <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/25 bg-[#0f3d21]/90 px-3 py-2 text-brand-cream shadow-xl backdrop-blur-xl sm:gap-3 sm:px-4 sm:py-2.5">
                  <BrandIcon className="h-8 w-8 shrink-0 sm:h-9 sm:w-9" />
                  <div className="min-w-0">
                    <p className="truncate font-serif text-sm font-bold text-white sm:text-base">
                      Nazirabegim · Quvasoy
                    </p>
                    <p className="truncate text-[11px] text-brand-cream/75">{site.address}</p>
                  </div>
                </div>

                <a
                  href={`https://yandex.uz/maps/?rtext=~40.293627,71.987609&rtt=auto`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto btn-gold shrink-0 px-3.5 py-2.5 text-xs shadow-xl sm:px-4"
                >
                  <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{mapUi.route}</span>
                  <ExternalLink className="h-3 w-3 opacity-80" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
