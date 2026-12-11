import { useEffect, useRef, useState } from 'react';
import {
  User,
  Phone,
  CalendarDays,
  Clock,
  Users,
  MessageSquare,
  CheckCircle2,
  Loader2,
  AlertCircle,
  PartyPopper,
  DoorOpen,
  X,
} from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import { CONTACT_INFO, WORKING_HOURS } from '../data/siteData';
import { SITE_TEXT, VALIDATION_TEXT } from '../data/contentTranslations';
import { ROOMS_UI } from '../data/roomsData';
import { formatPrice } from '../data/menuData';
import { useLanguage } from '../context/LanguageContext';
import { supabaseInsert } from '../lib/supabase';

/* ---------- Helpers ---------- */

// Time slots every 30 minutes between 10:00 and 22:00
const TIME_SLOTS = Array.from({ length: 25 }, (_, i) => {
  const minutes = 10 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${minutes % 60 === 0 ? '00' : '30'}`;
});

// Local date as YYYY-MM-DD (toISOString alone would use UTC)
const toLocalISO = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};
const todayISO = () => toLocalISO(new Date());
const maxDateISO = () => toLocalISO(new Date(Date.now() + 60 * 24 * 60 * 60 * 1000)); // 60 days ahead

const INITIAL_VALUES = { name: '', phone: '', date: '', time: '', guests: '2', notes: '' };

/**
 * Validation rules. Returns an object { fieldName: 'error message' }.
 * An empty object means the form is valid.
 */
function validate(values, lang) {
  const v = VALIDATION_TEXT[lang] ?? VALIDATION_TEXT.en;
  const errors = {};

  const name = values.name.trim();
  if (!name) errors.name = v.nameReq;
  else if (name.length < 2) errors.name = v.nameShort;
  else if (!/^[\p{L}\s'ʻʼ.-]+$/u.test(name)) errors.name = v.nameLetters;

  const phone = values.phone.trim();
  const digits = phone.replace(/\D/g, '');
  if (!phone) errors.phone = v.phoneReq;
  else if (!/^\+?[\d\s()-]+$/.test(phone) || digits.length < 9 || digits.length > 15)
    errors.phone = v.phoneInvalid;

  if (!values.date) errors.date = v.dateReq;
  else if (values.date < todayISO()) errors.date = v.datePast;
  else if (values.date > maxDateISO()) errors.date = v.dateMax;

  if (!values.time) errors.time = v.timeReq;
  else if (values.date === todayISO()) {
    // For same-day bookings require at least 30 minutes notice
    const [h, m] = values.time.split(':').map(Number);
    const now = new Date();
    if (h * 60 + m < now.getHours() * 60 + now.getMinutes() + 30)
      errors.time = v.timeSoon;
  }

  const guests = Number(values.guests);
  if (!values.guests) errors.guests = v.guestsReq;
  else if (!Number.isInteger(guests) || guests < 1 || guests > 20)
    errors.guests = v.guestsRange;

  return errors;
}

/* ---------- Reusable field wrapper ---------- */
function Field({ id, label, icon: Icon, error, optionalLabel, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-brand-brown">
        {label}
        {optionalLabel ? (
          <span className="ml-1 font-normal text-stone-400">{optionalLabel}</span>
        ) : (
          <span className="ml-0.5 text-brand-gold" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-brand-green/60" aria-hidden="true" />
        {children}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-red-600">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- Main component ---------- */
export default function ReservationForm({ selectedRoom = null, onClearRoom, onRoomBooked }) {
  const { lang, t } = useLanguage();
  const site = SITE_TEXT[lang] ?? SITE_TEXT.en;
  const roomsUi = ROOMS_UI[lang] ?? ROOMS_UI.en;
  const hoursList = [
    { days: site.weekdays, hours: WORKING_HOURS[0].hours },
    { days: site.weekends, hours: WORKING_HOURS[1].hours },
  ];
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success'
  const [confirmed, setConfirmed] = useState(null);
  const successRef = useRef(null);

  // Errors are derived from current values on every render (no duplicated state)
  const errors = validate(values, lang);
  // Only show an error after the user has left the field or tried to submit
  const visibleError = (field) => (touched[field] || submitAttempted ? errors[field] : undefined);

  // Move focus to the success message so screen readers announce it
  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };

  const handleBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const fieldErrors = Object.keys(errors);
    if (fieldErrors.length) {
      // Focus the first invalid field
      document.getElementById(`res-${fieldErrors[0]}`)?.focus();
      return;
    }

    setStatus('submitting');
    const bookedRoom = selectedRoom;
    const roomName = bookedRoom ? (bookedRoom.names[lang] ?? bookedRoom.names.en) : null;

    const record = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      date: values.date,
      time: values.time,
      guests: Number(values.guests),
      room_name: roomName,
      notes: values.notes.trim() || null,
    };

    // 1. Save to Supabase
    const { data: sbData } = await supabaseInsert('reservations', record);
    const savedRow = Array.isArray(sbData) && sbData[0] ? sbData[0] : null;

    // 2. Always save to localStorage too so Admin Panel immediately shows every booking
    try {
      const key = 'nazirabegim_reservations';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      const localItem = {
        id: savedRow?.id ?? `local-${Date.now()}`,
        supabaseId: savedRow?.id ?? null,
        ...record,
        status: 'new',
        created_at: savedRow?.created_at ?? new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify([localItem, ...existing]));
    } catch {
      // ignore storage errors
    }

    setConfirmed({ ...values, roomName });
    if (bookedRoom && onRoomBooked) onRoomBooked(bookedRoom.id, values.time);
    setStatus('success');
    setValues(INITIAL_VALUES);
    setTouched({});
    setSubmitAttempted(false);
  };

  // Shared props for each input: wiring for value, validation state and accessibility
  const fieldProps = (name) => {
    const error = visibleError(name);
    return {
      id: `res-${name}`,
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      'aria-invalid': Boolean(error),
      'aria-describedby': error ? `res-${name}-error` : undefined,
      className: `w-full rounded-2xl border bg-brand-cream-light py-3 pl-12 pr-4 text-brand-brown placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-2 ${
        error
          ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
          : 'border-stone-200 focus:border-brand-green focus:ring-brand-green/20'
      }`,
    };
  };

  const formattedDate = (iso) =>
    new Date(`${iso}T00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <section id="reservation" aria-labelledby="reservation-title" className="scroll-mt-20 bg-brand-cream py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="reservation-title"
          eyebrow={t.reservation.eyebrow}
          title={t.reservation.title}
          subtitle={t.reservation.subtitle}
        />

        <Reveal className="grid overflow-hidden rounded-[2rem] bg-white shadow-card lg:grid-cols-5">
          {/* Info panel */}
          <aside className="relative bg-brand-green bg-suzani-light p-8 text-brand-cream sm:p-10 lg:col-span-2">
            <h3 className="text-2xl font-bold">{t.reservation.asideTitle}</h3>
            <p className="mt-3 leading-relaxed text-brand-cream/80">{t.reservation.asideDesc}</p>

            <div className="mt-8 space-y-6">
              <div>
                <h4 className="mb-2 flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-brand-gold-light">
                  <Clock className="h-4 w-4" aria-hidden="true" /> {t.reservation.hoursTitle}
                </h4>
                <ul className="space-y-1 text-brand-cream/90">
                  {hoursList.map(({ days, hours }) => (
                    <li key={days} className="flex justify-between gap-4">
                      <span>{days}</span>
                      <span className="font-medium">{hours}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="mb-2 flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-brand-gold-light">
                  <PartyPopper className="h-4 w-4" aria-hidden="true" /> {t.reservation.eventsTitle}
                </h4>
                <p className="text-brand-cream/90">
                  {t.reservation.eventsText}{' '}
                  <a href={CONTACT_INFO.phoneHref} className="font-semibold text-brand-gold-light underline-offset-4 hover:underline">
                    {CONTACT_INFO.phone}
                  </a>
                </p>
              </div>
            </div>
          </aside>

          {/* Form / success message */}
          <div className="p-6 sm:p-10 lg:col-span-3">
            {status === 'success' && confirmed ? (
              <div role="status" className="flex h-full animate-zoom-in flex-col items-center justify-center py-10 text-center">
                <span className="mb-5 inline-flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                  <CheckCircle2 className="h-11 w-11 text-brand-green" aria-hidden="true" />
                </span>
                <h3 ref={successRef} tabIndex={-1} className="text-3xl font-bold text-brand-green focus:outline-none">
                  {t.reservation.thanks}, {confirmed.name.split(' ')[0]}!
                </h3>
                <p className="mt-3 max-w-md text-stone-600">
                  {confirmed.roomName && (
                    <>
                      <strong className="text-brand-green">{confirmed.roomName}</strong> ·{' '}
                    </>
                  )}
                  <strong>{confirmed.guests}</strong> · <strong>{formattedDate(confirmed.date)}</strong> ·{' '}
                  <strong>{confirmed.time}</strong> · <strong>{confirmed.phone}</strong>
                </p>
                <button type="button" onClick={() => setStatus('idle')} className="btn-green mt-8">
                  {t.reservation.another}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-describedby="form-note" className="grid gap-5 sm:grid-cols-2">
                {selectedRoom && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand-gold/40 bg-brand-cream/70 px-4 py-3 text-sm sm:col-span-2">
                    <span className="flex items-center gap-2 font-medium text-brand-green">
                      <DoorOpen className="h-5 w-5 shrink-0 text-brand-gold" aria-hidden="true" />
                      <span>
                        {roomsUi.selectedPrefix}{' '}
                        <strong>{selectedRoom.names[lang] ?? selectedRoom.names.en}</strong> (
                        {formatPrice(selectedRoom.pricePerHour)} {roomsUi.perHour})
                      </span>
                    </span>
                    {onClearRoom && (
                      <button
                        type="button"
                        onClick={onClearRoom}
                        aria-label="Clear selected room"
                        className="rounded-full p-1 text-stone-500 hover:bg-white hover:text-brand-brown"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
                <Field id="res-name" label={t.reservation.name} icon={User} error={visibleError('name')} className="sm:col-span-2">
                  <input type="text" autoComplete="name" placeholder={t.reservation.namePh} {...fieldProps('name')} />
                </Field>

                <Field id="res-phone" label={t.reservation.phone} icon={Phone} error={visibleError('phone')} className="sm:col-span-2">
                  <input type="tel" autoComplete="tel" inputMode="tel" placeholder="+998 90 123 45 67" {...fieldProps('phone')} />
                </Field>

                <Field id="res-date" label={t.reservation.date} icon={CalendarDays} error={visibleError('date')}>
                  <input type="date" min={todayISO()} max={maxDateISO()} {...fieldProps('date')} />
                </Field>

                <Field id="res-time" label={t.reservation.time} icon={Clock} error={visibleError('time')}>
                  <select {...fieldProps('time')}>
                    <option value="">{t.reservation.selectTime}</option>
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field id="res-guests" label={t.reservation.guests} icon={Users} error={visibleError('guests')} className="sm:col-span-2">
                  <input type="number" min="1" max="20" step="1" inputMode="numeric" {...fieldProps('guests')} />
                </Field>

                <Field id="res-notes" label={t.reservation.notes} icon={MessageSquare} optionalLabel={t.reservation.optional} className="sm:col-span-2">
                  <textarea
                    id="res-notes"
                    name="notes"
                    rows={3}
                    value={values.notes}
                    onChange={handleChange}
                    placeholder={t.reservation.notesPh}
                    className="w-full resize-none rounded-2xl border border-stone-200 bg-brand-cream-light py-3 pl-12 pr-4 text-brand-brown placeholder:text-stone-400 focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                  />
                </Field>

                <div className="flex flex-col items-start gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p id="form-note" className="text-sm text-stone-500">
                    <span className="text-brand-gold">*</span> {t.reservation.requiredNote}
                  </p>
                  <button type="submit" disabled={status === 'submitting'} className="btn-gold w-full px-8 py-4 text-base disabled:cursor-wait disabled:opacity-70 sm:w-auto">
                    {status === 'submitting' ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        {t.reservation.sending}
                      </>
                    ) : (
                      <>
                        <CalendarDays className="h-5 w-5" aria-hidden="true" />
                        {t.reservation.submit}
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

