import { useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Lock, Sparkles, Users } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import SmartImage from './ui/SmartImage';
import { ROOMS_UI } from '../data/roomsData';
import { formatPrice } from '../data/menuData';
import { useLanguage } from '../context/LanguageContext';

export default function Rooms({ rooms, onSelectRoom }) {
  const { lang } = useLanguage();
  const ui = ROOMS_UI[lang] ?? ROOMS_UI.en;
  const [filter, setFilter] = useState('all'); // 'all' | 'available' | 'booked'

  const availableCount = useMemo(() => rooms.filter((r) => r.status === 'available').length, [rooms]);
  const bookedCount = rooms.length - availableCount;

  const filteredRooms = useMemo(() => {
    if (filter === 'all') return rooms;
    return rooms.filter((r) => r.status === filter);
  }, [rooms, filter]);

  const handleBookClick = (room) => {
    onSelectRoom(room);
    document.getElementById('reservation')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="rooms"
      aria-labelledby="rooms-title"
      className="relative scroll-mt-20 overflow-hidden bg-brand-green py-14 sm:py-20 lg:py-28"
    >
      {/* Subtle Uzbek suzani background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-brand-gold/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading id="rooms-title" eyebrow={ui.eyebrow} title={ui.title} subtitle={ui.subtitle} light />

        {/* Live availability bar + Filter tabs */}
        <div className="mb-8 flex flex-col items-center justify-between gap-3 sm:mb-10 sm:flex-row sm:gap-4">
          {/* Status counters */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400 sm:h-2.5 sm:w-2.5" aria-hidden="true" />
              {availableCount} {ui.freeCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-200 sm:gap-2 sm:px-4 sm:py-2 sm:text-sm">
              <span className="h-2 w-2 rounded-full bg-red-400 sm:h-2.5 sm:w-2.5" aria-hidden="true" />
              {bookedCount} {ui.busyCount}
            </span>
          </div>

          {/* Filter pills */}
          <div
            role="tablist"
            aria-label="Room availability filter"
            className="inline-flex max-w-full rounded-full border border-brand-cream/20 bg-brand-green-dark/80 p-1 backdrop-blur"
          >
            {[
              { id: 'all', label: ui.filterAll },
              { id: 'available', label: ui.filterAvailable },
              { id: 'booked', label: ui.filterBooked },
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:px-4 sm:py-2 sm:text-sm ${
                    active ? 'bg-brand-gold text-white shadow' : 'text-brand-cream/75 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rooms grid */}
        <div key={filter} className="grid animate-fade-in gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map((room, i) => {
            const isAvailable = room.status === 'available';
            const name = room.names[lang] ?? room.names.en;
            const desc = room.descriptions[lang] ?? room.descriptions.en;
            const amenities = room.amenities[lang] ?? room.amenities.en;

            return (
              <Reveal key={room.id} delay={(i % 3) * 100}>
                <article
                  className={`group flex h-full flex-col overflow-hidden rounded-[1.75rem] border bg-brand-cream-light shadow-card transition-all duration-300 ${
                    isAvailable
                      ? 'border-brand-gold/30 hover:-translate-y-1.5 hover:shadow-2xl'
                      : 'border-white/15 opacity-95'
                  }`}
                >
                  {/* Photo header */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <SmartImage
                      src={room.image}
                      alt={name}
                      className={`h-full w-full object-cover transition-transform duration-700 ${
                        isAvailable ? 'group-hover:scale-110' : 'grayscale-[35%]'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-brand-brown/85 via-brand-brown/20 to-transparent"
                    />

                    {/* Top-left: Boʻsh / Band (Zanit) badge */}
                    <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                      {isAvailable ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-lg backdrop-blur">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-200" aria-hidden="true" />
                          {ui.available}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600/95 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-lg backdrop-blur">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          {ui.booked}
                        </span>
                      )}
                    </div>

                    {/* Top-right: Capacity badge */}
                    <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand-brown/80 px-3 py-1.5 text-xs font-semibold text-brand-cream backdrop-blur">
                      <Users className="h-3.5 w-3.5 text-brand-gold-light" aria-hidden="true" />
                      {room.capacity} {ui.guests}
                    </span>

                    {/* Bottom overlay: Price pill */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 sm:bottom-3.5 sm:left-4 sm:right-4">
                      <div className="rounded-xl bg-brand-brown/85 px-3 py-1.5 backdrop-blur-md sm:rounded-2xl sm:px-3.5 sm:py-2">
                        <span className="font-serif text-base font-bold text-brand-gold-light sm:text-xl">
                          {formatPrice(room.pricePerHour)}
                        </span>
                        <span className="ml-1 text-[11px] font-medium text-brand-cream/80 sm:text-xs">{ui.perHour}</span>
                      </div>

                      {!isAvailable && room.bookedUntil && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-950/85 px-2.5 py-1 text-[11px] font-medium text-red-200 backdrop-blur sm:px-3 sm:py-1.5 sm:text-xs">
                          <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                          {lang === 'uz'
                            ? `${room.bookedUntil} ${ui.bookedUntil}`
                            : `${ui.bookedUntil} ${room.bookedUntil}`}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="flex flex-1 flex-col p-4 sm:p-6">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-xl font-bold text-brand-green sm:text-2xl">{name}</h3>
                      {isAvailable && <Sparkles className="h-5 w-5 shrink-0 text-brand-gold" aria-hidden="true" />}
                    </div>

                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-stone-600">{desc}</p>

                    {/* Amenities */}
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {amenities.map((item) => (
                        <li
                          key={item}
                          className="inline-flex items-center gap-1 rounded-full border border-brand-gold/25 bg-brand-cream/70 px-2.5 py-1 text-xs font-medium text-brand-brown"
                        >
                          <CheckCircle2 className="h-3 w-3 text-brand-green" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>

                    {/* Action button */}
                    <div className="mt-6 border-t border-brand-cream pt-5">
                      {isAvailable ? (
                        <button
                          type="button"
                          onClick={() => handleBookClick(room)}
                          className="btn-gold w-full py-3.5 text-sm"
                        >
                          <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                          {ui.bookBtn}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-red-200 bg-red-50 px-6 py-3.5 text-sm font-semibold text-red-600"
                        >
                          <Lock className="h-4 w-4" aria-hidden="true" />
                          {ui.bookedBtn}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

