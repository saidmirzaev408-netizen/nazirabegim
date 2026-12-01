import { useState } from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import QrShareModal, { QrMiniCard } from './ui/QrShareModal';
import { CONTACT_INFO, SOCIAL_LINKS, WORKING_HOURS } from '../data/siteData';
import { SITE_TEXT } from '../data/contentTranslations';
import { useLanguage } from '../context/LanguageContext';

export default function Contact() {
  const [qrOpen, setQrOpen] = useState(false);
  const { lang, t } = useLanguage();
  const site = SITE_TEXT[lang] ?? SITE_TEXT.en;
  const hoursList = [
    { days: site.weekdays, hours: WORKING_HOURS[0].hours },
    { days: site.weekends, hours: WORKING_HOURS[1].hours },
  ];
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(CONTACT_INFO.mapQuery)}&z=15&output=embed`;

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
              <h3 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wider text-brand-gold-light">{t.contact.follow}</h3>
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

          {/* Embedded Google Map (no API key required) */}
          <Reveal className="min-h-[380px] overflow-hidden rounded-[2rem] border-4 border-white shadow-card lg:col-span-3">
            <iframe
              title="Map showing the location of Nazirabegim restaurant in Tashkent"
              src={mapSrc}
              className="h-full min-h-[380px] w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </Reveal>
        </div>
      </div>

      <QrShareModal isOpen={qrOpen} onClose={() => setQrOpen(false)} />
    </section>
  );
}

