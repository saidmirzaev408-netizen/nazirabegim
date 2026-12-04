import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Search, X, Layers, Navigation, ZoomIn, ZoomOut, Maximize2, Minimize2 } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import QrShareModal, { QrMiniCard } from './ui/QrShareModal';
import { CONTACT_INFO, SOCIAL_LINKS, WORKING_HOURS } from '../data/siteData';
import { SITE_TEXT } from '../data/contentTranslations';
import { useLanguage } from '../context/LanguageContext';

const MAP_UI = {
  uz: {
    placeholder: 'Manzil yoki joy nomini qidiring… (masalan, Chorsu, Yunusobod)',
    searchBtn: 'Qidirish',
    map: 'Xarita',
    satellite: 'Sputnik',
    reset: 'Nazirabegim',
  },
  ru: {
    placeholder: 'Поиск адреса или места… (например, Чорсу, Юнусабад)',
    searchBtn: 'Найти',
    map: 'Карта',
    satellite: 'Спутник',
    reset: 'Nazirabegim',
  },
  en: {
    placeholder: 'Search address or place… (e.g. Chorsu, Tashkent City)',
    searchBtn: 'Search',
    map: 'Map',
    satellite: 'Satellite',
    reset: 'Nazirabegim',
  },
};

const QUICK_PLACES = [
  { label: 'Nazirabegim (Quvasoy)', query: CONTACT_INFO.mapQuery },
  { label: 'Quvasoy markazi', query: 'Quvasoy, Fergana Region, Uzbekistan' },
  { label: 'Fargʻona', query: 'Fergana, Uzbekistan' },
  { label: 'Margʻilon', query: 'Margilan, Uzbekistan' },
];

export default function Contact() {
  const [qrOpen, setQrOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [mapQuery, setMapQuery] = useState(CONTACT_INFO.mapQuery);
  const [mapType, setMapType] = useState('k'); // 'k' = clean HD satellite (no third-party POI clutter), 'm' = standard map
  const [zoom, setZoom] = useState(18);
  const [expanded, setExpanded] = useState(false);
  const { lang, t } = useLanguage();

  const site = SITE_TEXT[lang] ?? SITE_TEXT.en;
  const mapUi = MAP_UI[lang] ?? MAP_UI.en;
  const isHomePin = mapQuery === CONTACT_INFO.mapQuery;

  const hoursList = [
    { days: site.weekdays, hours: WORKING_HOURS[0].hours },
    { days: site.weekends, hours: WORKING_HOURS[1].hours },
  ];

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=${mapType}&z=${zoom}&hl=${lang}&output=embed`;

  const handleMapSearch = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;
    setMapQuery(q);
  };

  const handleQuickSelect = (query, label) => {
    setMapQuery(query);
    setSearchInput(label === 'Nazirabegim' ? '' : label);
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
    <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 bg-brand-cream-light py-20 lg:py-28">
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

            <Reveal delay={450}>
              <QrMiniCard onOpenModal={() => setQrOpen(true)} />
            </Reveal>
          </div>

          {/* Interactive HD Google Map with Zerkalniy Search Bar, Zoom & Fullscreen */}
          <Reveal
            className={`flex flex-col overflow-hidden bg-white shadow-card transition-all ${
              expanded
                ? 'fixed inset-4 z-[80] rounded-3xl border-4 border-brand-gold/60 shadow-2xl'
                : 'min-h-[520px] rounded-[2rem] border-4 border-white lg:col-span-3'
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
                          setMapQuery(CONTACT_INFO.mapQuery);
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
                      const active = mapQuery === place.query;
                      return (
                        <button
                          key={place.label}
                          type="button"
                          onClick={() => handleQuickSelect(place.query, place.label)}
                          className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                            active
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
                        onClick={() => setMapType('m')}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-all ${
                          mapType === 'm' ? 'bg-white text-brand-green shadow-sm' : 'text-brand-cream/80 hover:text-white'
                        }`}
                      >
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        {mapUi.map}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapType('k')}
                        className={`rounded-full px-3 py-1 font-semibold transition-all ${
                          mapType === 'k' ? 'bg-white text-brand-green shadow-sm' : 'text-brand-cream/80 hover:text-white'
                        }`}
                      >
                        {mapUi.satellite} HD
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

            {/* Embedded Google Map + Custom Nazirabegim Pin Label */}
            <div className="relative flex-1 min-h-[380px]">
              <iframe
                key={mapSrc}
                title={`Map showing ${mapQuery}`}
                src={mapSrc}
                className="h-full min-h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />

              {isHomePin && (
                <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 translate-y-2">
                  <div className="inline-flex items-center gap-2 rounded-full border-2 border-brand-gold bg-[#0f3d21]/95 px-4 py-1.5 text-brand-cream shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md">
                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-brand-gold-light" aria-hidden="true" />
                    <span className="font-serif text-sm font-bold tracking-wide text-white">Nazirabegim</span>
                    <span className="text-[11px] font-medium text-brand-gold-light">· Quvasoy</span>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>

      <QrShareModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
    </section>
  );
}
