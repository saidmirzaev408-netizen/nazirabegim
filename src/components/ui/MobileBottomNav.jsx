import { CalendarCheck, DoorOpen, Home, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useCart } from '../../context/CartContext';
import useScrollSpy from '../../hooks/useScrollSpy';

const MOBILE_NAV_LABELS = {
  uz: { home: 'Asosiy', menu: 'Menyu', rooms: 'Xonalar', reserve: 'Bron', cart: 'Savat' },
  ru: { home: 'Главная', menu: 'Меню', rooms: 'Комнаты', reserve: 'Бронь', cart: 'Корзина' },
  en: { home: 'Home', menu: 'Menu', rooms: 'Rooms', reserve: 'Book', cart: 'Cart' },
};

const TRACKED_SECTIONS = ['home', 'menu', 'rooms', 'reservation'];

/**
 * App-style frosted mirror-glass bottom navigation bar shown only on mobile phones (< md).
 */
export default function MobileBottomNav() {
  const { lang } = useLanguage();
  const { totalItems, openCart } = useCart();
  const activeId = useScrollSpy(TRACKED_SECTIONS);
  const labels = MOBILE_NAV_LABELS[lang] ?? MOBILE_NAV_LABELS.en;

  const links = [
    { id: 'home', href: '#home', label: labels.home, icon: Home },
    { id: 'menu', href: '#menu', label: labels.menu, icon: UtensilsCrossed },
    { id: 'rooms', href: '#rooms', label: labels.rooms, icon: DoorOpen },
    { id: 'reservation', href: '#reservation', label: labels.reserve, icon: CalendarCheck },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/20 bg-[#0d2b1a]/90 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_28px_rgba(0,0,0,0.35)] backdrop-blur-xl md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
        {links.map(({ id, href, label, icon: Icon }) => {
          const active = activeId === id;
          return (
            <a
              key={id}
              href={href}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-all active:scale-95 ${
                active
                  ? 'bg-brand-gold/20 text-brand-gold-light'
                  : 'text-brand-cream/75 hover:text-white'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'text-brand-gold-light' : ''}`} aria-hidden="true" />
              <span className="truncate">{label}</span>
            </a>
          );
        })}

        {/* Cart button with live badge */}
        <button
          type="button"
          onClick={openCart}
          className="relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold text-brand-cream/85 transition-all hover:text-white active:scale-95"
        >
          <span className="relative">
            <ShoppingBag className="h-5 w-5 text-brand-gold-light" aria-hidden="true" />
            {totalItems > 0 && (
              <span className="absolute -right-2 -top-1.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-brand-gold px-1 text-[9px] font-bold text-white shadow">
                {totalItems}
              </span>
            )}
          </span>
          <span className="truncate">{labels.cart}</span>
        </button>
      </div>
    </nav>
  );
}

