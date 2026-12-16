import { useEffect, useState } from 'react';
import { Menu as MenuIcon, X, CalendarCheck, LogIn, LogOut, User, ShoppingBag, Clock } from 'lucide-react';
import Logo from './ui/Logo';
import LanguageSwitcher from './ui/LanguageSwitcher';
import useScrollSpy from '../hooks/useScrollSpy';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import { NAV_LINKS } from '../data/siteData';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';

const SECTION_IDS = NAV_LINKS.map((link) => link.id);
const CART_LABEL = { uz: 'Savat', ru: 'Корзина', en: 'Cart' };

/** Compact live ticking clock & date pill in mirror-glass style */
function LiveClock({ solid }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div
      aria-label={`${timeStr} ${dateStr}`}
      className={`hidden h-10 shrink-0 items-center gap-2 rounded-full px-3 backdrop-blur-md transition-all lg:inline-flex ${solid
          ? 'border border-white/70 bg-white/55 text-brand-green shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
          : 'border border-white/25 bg-white/10 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
        }`}
    >
      <Clock className="h-3.5 w-3.5 shrink-0 text-brand-gold" aria-hidden="true" />
      <div className="flex flex-col leading-none">
        <span className="font-mono text-xs font-bold tabular-nums tracking-wide">{timeStr}</span>
        <span
          className={`mt-0.5 font-mono text-[10px] tabular-nums ${solid ? 'text-brand-brown/70' : 'text-brand-cream/75'
            }`}
        >
          {dateStr}
        </span>
      </div>
    </div>
  );
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeId = useScrollSpy(SECTION_IDS);
  const { user, logout } = useAuth();
  const { lang, t } = useLanguage();
  const { totalItems, openCart } = useCart();

  useLockBodyScroll(isOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    const onResize = () => window.innerWidth >= 1280 && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [isOpen]);

  const solid = scrolled || isOpen;
  const closeMenu = () => setIsOpen(false);
  const kassaText = CART_LABEL[lang] ?? 'Cart';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[60] transition-all duration-500 ${solid
          ? 'border-b border-white/60 bg-[#fffbeb]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_36px_-10px_rgba(20,83,45,0.22)] backdrop-blur-2xl backdrop-saturate-150'
          : 'border-b border-white/20 bg-[#0c2216]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_32px_-8px_rgba(0,0,0,0.32)] backdrop-blur-xl backdrop-saturate-150'
        }`}
    >
      {/* Subtle glossy mirror reflection layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${solid
            ? 'bg-gradient-to-b from-white/55 via-white/15 to-transparent'
            : 'bg-gradient-to-b from-white/15 via-white/5 to-transparent'
          }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent"
      />

      <nav
        aria-label="Main navigation"
        className="relative mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-6 lg:px-8"
      >
        {/* Left: Brand logo + live clock & date */}
        <div className="flex shrink-0 items-center gap-3">
          <a
            href="#home"
            aria-label="Nazirabegim – back to top"
            className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
          >
            <Logo variant={solid ? 'dark' : 'light'} />
          </a>
          <LiveClock solid={solid} />
        </div>

        {/* Center: Mirror-glass pill navigation bar */}
        <ul
          className={`hidden items-center gap-0.5 rounded-full p-1 transition-all duration-300 xl:flex ${solid
              ? 'border border-white/75 bg-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_16px_-4px_rgba(20,83,45,0.12)] backdrop-blur-md'
              : 'border border-white/25 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_16px_-4px_rgba(0,0,0,0.25)] backdrop-blur-md'
            }`}
        >
          {NAV_LINKS.map(({ id }) => {
            const isActive = activeId === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={isActive ? 'page' : undefined}
                  className={`block whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${solid
                      ? isActive
                        ? 'bg-brand-green/90 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_12px_rgba(20,83,45,0.28)]'
                        : 'text-brand-brown/90 hover:bg-white/75 hover:text-brand-green'
                      : isActive
                        ? 'bg-brand-gold/95 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_12px_rgba(217,119,6,0.35)]'
                        : 'text-brand-cream/95 hover:bg-white/15 hover:text-white'
                    }`}
                >
                  {t.nav[id]}
                </a>
              </li>
            );
          })}
        </ul>

        {/* Right: Uniform height mirror-glass action controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitcher variant={solid ? 'solid' : 'transparent'} />

          {/* Kassa button */}
          <button
            type="button"
            onClick={openCart}
            aria-label={kassaText}
            className={`relative inline-flex h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold backdrop-blur-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:h-10 sm:px-3.5 ${solid
                ? 'border border-white/70 bg-white/55 text-brand-green shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] hover:border-brand-gold/50 hover:bg-white/80'
                : 'border border-white/25 bg-white/10 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] hover:border-brand-gold-light hover:bg-white/20'
              }`}
          >
            <ShoppingBag className="h-4 w-4 text-brand-gold" aria-hidden="true" />
            <span className="hidden sm:inline">{kassaText}</span>
            {totalItems > 0 && (
              <span className="inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-bold text-white shadow sm:h-5 sm:min-w-[1.25rem] sm:px-1.5 sm:text-[11px]">
                {totalItems}
              </span>
            )}
          </button>

          {/* Login / User */}
          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <span
                className={`inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold backdrop-blur-md ${solid
                    ? 'border border-white/70 bg-white/55 text-brand-green shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                    : 'border border-white/25 bg-white/15 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                  }`}
              >
                <User className="h-4 w-4" aria-hidden="true" />
                {user.name.split(' ')[0]}
              </span>
              <button
                type="button"
                onClick={logout}
                aria-label={t.nav.logout}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${solid
                    ? 'text-brand-brown/80 hover:bg-white/60 hover:text-brand-green'
                    : 'text-brand-cream/90 hover:bg-white/15 hover:text-white'
                  }`}
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <a
              href="/login"
              className={`hidden h-10 shrink-0 cursor-pointer touch-manipulation items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold backdrop-blur-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold active:scale-95 sm:inline-flex ${solid
                  ? 'border border-white/70 bg-white/55 text-brand-green shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] hover:bg-white/80'
                  : 'border border-white/25 bg-white/10 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-white/20'
                }`}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {t.nav.login}
            </a>
          )}

          {/* Primary Gold CTA */}
          <a
            href="#reservation"
            className="btn-gold hidden h-10 shrink-0 whitespace-nowrap px-4 py-0 text-xs sm:inline-flex"
          >
            <CalendarCheck className="h-4 w-4" aria-hidden="true" />
            {t.nav.reserveBtn}
          </a>

          {/* Hamburger button (mobile + tablet + smaller laptops) */}
          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:h-10 sm:w-10 xl:hidden ${solid ? 'bg-brand-green text-brand-cream' : 'bg-white/15 text-white backdrop-blur'
              }`}
          >
            {isOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" /> : <MenuIcon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* Mobile / tablet slide-down menu */}
      <div
        id="mobile-menu"
        className={`absolute inset-x-0 top-16 h-[calc(100dvh-4rem)] overflow-y-auto bg-brand-cream-light bg-suzani transition-all duration-300 sm:top-20 sm:h-[calc(100dvh-5rem)] xl:hidden ${isOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'
          }`}
      >
        <ul className="mx-auto flex max-w-lg flex-col gap-1 px-6 py-5">
          {/* Quick Login / Account action right at the top of mobile menu */}
          <li className="mb-3">
            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  closeMenu();
                }}
                className="inline-flex w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full border border-brand-green/25 bg-white py-3 text-sm font-semibold text-brand-green shadow-sm active:scale-95"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t.nav.logout} ({user.name.split(' ')[0]})
              </button>
            ) : (
              <a
                href="/login"
                onClick={closeMenu}
                className="btn-green w-full py-3.5 text-base shadow-md"
              >
                <LogIn className="h-5 w-5 text-brand-gold-light" aria-hidden="true" />
                {t.nav.loginRegister}
              </a>
            )}
          </li>
          {NAV_LINKS.map(({ id }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={closeMenu}
                aria-current={activeId === id ? 'page' : undefined}
                className={`block rounded-xl px-4 py-3 font-serif text-2xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold ${activeId === id ? 'bg-brand-green text-brand-cream' : 'text-brand-green hover:bg-brand-cream'
                  }`}
              >
                {t.nav[id]}
              </a>
            </li>
          ))}
          <li className="mt-4 flex flex-col gap-3">
            <a href="#reservation" onClick={closeMenu} className="btn-gold w-full py-3.5 text-base">
              <CalendarCheck className="h-5 w-5" aria-hidden="true" />
              {t.nav.reserveBtn}
            </a>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                openCart();
              }}
              className="btn-green w-full py-3.5 text-base"
            >
              <ShoppingBag className="h-5 w-5 text-brand-gold-light" aria-hidden="true" />
              {kassaText} {totalItems > 0 ? `(${totalItems})` : ''}
            </button>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  closeMenu();
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand-green/25 bg-white py-3.5 text-base font-semibold text-brand-green"
              >
                <LogOut className="h-5 w-5" aria-hidden="true" />
                {t.nav.logout} ({user.name.split(' ')[0]})
              </button>
            ) : (
              <a
                href="/login"
                onClick={closeMenu}
                className="inline-flex w-full cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-full border border-brand-green/25 bg-white py-3.5 text-base font-semibold text-brand-green active:scale-95"
              >
                <LogIn className="h-5 w-5" aria-hidden="true" />
                {t.nav.loginRegister}
              </a>
            )}
          </li>
        </ul>
      </div>
    </header>
  );
}
