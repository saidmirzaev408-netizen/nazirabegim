import { ArrowUp, MapPin, Phone, Mail } from 'lucide-react';
import Logo from './ui/Logo';
import { IkatBand } from './ui/Ornament';
import { CONTACT_INFO, NAV_LINKS, SOCIAL_LINKS, WORKING_HOURS } from '../data/siteData';
import { SITE_TEXT } from '../data/contentTranslations';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { lang, t } = useLanguage();
  const site = SITE_TEXT[lang] ?? SITE_TEXT.en;
  const hoursList = [
    { days: site.weekdays, hours: WORKING_HOURS[0].hours },
    { days: site.weekends, hours: WORKING_HOURS[1].hours },
  ];
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-brand-brown text-brand-cream/80">
      <IkatBand />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:gap-10 sm:px-6 sm:py-16 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <a href="#home" aria-label="Nazirabegim – back to top" className="inline-block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold">
            <Logo variant="light" />
          </a>
          <p className="mt-5 text-sm leading-relaxed">{t.footer.desc}</p>
          <ul className="mt-6 flex gap-3">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} (opens in a new tab)`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-cream/20 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold hover:bg-brand-gold hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Quick links */}
        <nav aria-label="Footer navigation">
          <h2 className="mb-5 text-lg font-semibold text-brand-cream">{t.footer.quickLinks}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {[...NAV_LINKS, { id: 'reservation' }].map(({ id }) => (
              <li key={id}>
                <a href={`#${id}`} className="transition-colors hover:text-brand-gold-light">
                  {t.nav[id]}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact */}
        <div>
          <h2 className="mb-5 text-lg font-semibold text-brand-cream">{t.footer.contact}</h2>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" aria-hidden="true" />
              <address className="not-italic">{site.address}</address>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" aria-hidden="true" />
              <a href={CONTACT_INFO.phoneHref} className="hover:text-brand-gold-light">
                {CONTACT_INFO.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold" aria-hidden="true" />
              <a href={`mailto:${CONTACT_INFO.email}`} className="hover:text-brand-gold-light">
                {CONTACT_INFO.email}
              </a>
            </li>
          </ul>
        </div>

        {/* Hours */}
        <div>
          <h2 className="mb-5 text-lg font-semibold text-brand-cream">{t.footer.hours}</h2>
          <ul className="space-y-3 text-sm">
            {hoursList.map(({ days, hours }) => (
              <li key={days} className="flex justify-between gap-4 border-b border-brand-cream/10 pb-3">
                <span>{days}</span>
                <span className="font-medium text-brand-gold-light">{hours}</span>
              </li>
            ))}
          </ul>
          <a href="#reservation" className="btn-gold mt-6 w-full sm:w-auto">
            {t.nav.reserveBtn}
          </a>
        </div>
      </div>

      <div className="border-t border-brand-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {year} {t.footer.rights}
          </p>
          <a
            href="#home"
            className="inline-flex items-center gap-2 rounded-full border border-brand-cream/20 px-4 py-2 transition-colors hover:border-brand-gold hover:text-brand-gold-light focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            {t.footer.backTop}
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}

