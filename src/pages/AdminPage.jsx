import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  Lock,
  LogOut,
  Plus,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Unlock,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import KassaSection from '../components/KassaSection';
import SalesDashboard from '../components/SalesDashboard';
import StaffPayroll from '../components/StaffPayroll';
import AddDishModal from '../components/ui/AddDishModal';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import { BrandIcon } from '../components/ui/Logo';
import SmartImage from '../components/ui/SmartImage';
import { Link } from '../router';
import { useLanguage } from '../context/LanguageContext';
import { INITIAL_ROOMS, ROOMS_UI } from '../data/roomsData';
import { formatPrice } from '../data/menuData';
import { pingSupabase, supabaseDelete, supabaseInsert, supabaseSelect } from '../lib/supabase';

const ADMIN_SESSION_KEY = 'nazirabegim_admin_ok';
const ADMIN_CREDS_KEY = 'nazirabegim_admin_creds';
const CUSTOM_DISHES_KEY = 'nazirabegim_custom_dishes';
const ROOMS_KEY = 'nazirabegim_rooms';

function getSavedAdminPassword() {
  try {
    const raw = localStorage.getItem(ADMIN_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.password) return parsed.password;
    }
  } catch {
    // ignore
  }
  return '1234';
}

const ADMIN_UI = {
  uz: {
    gateTitle: 'Admin Panelga Kirish',
    gateSub: 'Boshqaruv paneliga kirish uchun PIN-kodni kiriting (standart: 1234).',
    pinPh: 'PIN-kod (1234)',
    enterBtn: 'Kirish',
    wrongPin: 'PIN-kod notoʻgʻri. Standart kod: 1234',
    backSite: 'Saytga qaytish',
    panelTitle: 'Admin Panel',
    logout: 'Chiqish',
    tabs: {
      pos: 'Kassa (POS)',
      kassa: 'Kunlik Atchot',
      reservations: 'Bronlar (Supabase)',
      staff: 'Ishchilar va Maosh',
      menu: 'Menyu (Taom qoʻshish)',
      rooms: 'Xonalar holati',
    },
    resTitle: 'Kelgan stol va xona bronlari',
    resEmpty: 'Hozircha Supabase bazasida bronlar yoʻq. Saytda bron qiling va "Yangilash" ni bosing.',
    refresh: 'Yangilash',
    addDishBtn: 'Yangi taom qoʻshish',
    customDishesTitle: 'Qoʻshilgan taomlar',
    noCustomDishes: 'Hozircha yangi taom qoʻshilmagan. Yuqoridagi tugma orqali qoʻshing — asosiy saytda darhol koʻrinadi.',
    roomsTitle: 'VIP Xonalarni boshqarish',
    roomsSub: 'Xonani bir bosishda "Boʻsh" yoki "Band" holatiga oʻtkazing — asosiy saytda darhol yangilanadi.',
    makeFree: 'Boʻshatish',
    makeBooked: 'Band qilish',
  },
  ru: {
    gateTitle: 'Вход в Админ-панель',
    gateSub: 'Введите PIN-код для доступа к управлению (по умолчанию: 1234).',
    pinPh: 'PIN-код (1234)',
    enterBtn: 'Войти',
    wrongPin: 'Неверный PIN-код. Код по умолчанию: 1234',
    backSite: 'На сайт',
    panelTitle: 'Админ-панель',
    logout: 'Выйти',
    tabs: {
      pos: 'Касса (POS)',
      kassa: 'Дневной отчёт',
      reservations: 'Брони (Supabase)',
      staff: 'Сотрудники и оплата',
      menu: 'Меню (Добавить блюдо)',
      rooms: 'Статус комнат',
    },
    resTitle: 'Поступившие бронирования',
    resEmpty: 'В базе Supabase пока нет броней. Оформите бронь на сайте и нажмите «Обновить».',
    refresh: 'Обновить',
    addDishBtn: 'Добавить блюдо',
    customDishesTitle: 'Добавленные блюда',
    noCustomDishes: 'Пока нет добавленных блюд. Добавьте блюдо — оно сразу появится на основном сайте.',
    roomsTitle: 'Управление VIP-комнатами',
    roomsSub: 'Переключайте статус комнат «Свободна / Занята» в один клик.',
    makeFree: 'Освободить',
    makeBooked: 'Забронировать',
  },
  en: {
    gateTitle: 'Admin Panel Login',
    gateSub: 'Enter the admin PIN to access restaurant management (default: 1234).',
    pinPh: 'PIN code (1234)',
    enterBtn: 'Sign In',
    wrongPin: 'Incorrect PIN. Default PIN is 1234.',
    backSite: 'Back to Site',
    panelTitle: 'Admin Panel',
    logout: 'Log Out',
    tabs: {
      pos: 'Kassa (POS)',
      kassa: 'Daily Report',
      reservations: 'Reservations (Supabase)',
      staff: 'Staff & Wages',
      menu: 'Menu Manager',
      rooms: 'Rooms Status',
    },
    resTitle: 'Incoming Reservations',
    resEmpty: 'No reservations in Supabase yet. Submit a booking on the site and click Refresh.',
    refresh: 'Refresh',
    addDishBtn: 'Add New Dish',
    customDishesTitle: 'Custom Added Dishes',
    noCustomDishes: 'No custom dishes added yet. Add a dish and it appears live on the public menu.',
    roomsTitle: 'Manage VIP Rooms',
    roomsSub: 'Toggle any room between Available and Booked with one click.',
    makeFree: 'Set Available',
    makeBooked: 'Set Booked',
  },
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function AdminPage() {
  const { lang, t } = useLanguage();
  const ui = ADMIN_UI[lang] ?? ADMIN_UI.en;
  const roomsUi = ROOMS_UI[lang] ?? ROOMS_UI.en;

  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(ADMIN_SESSION_KEY) === '1');
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('kassa'); // 'kassa' | 'staff' | 'menu' | 'rooms'

  const [customDishes, setCustomDishes] = useState(() => readStorage(CUSTOM_DISHES_KEY, []));
  const [rooms, setRooms] = useState(() => readStorage(ROOMS_KEY, INITIAL_ROOMS));
  const [reservations, setReservations] = useState([]);
  const [addDishOpen, setAddDishOpen] = useState(false);
  const [dbConnected, setDbConnected] = useState(null);

  const loadReservations = async () => {
    const { data } = await supabaseSelect('reservations', 'select=*&order=created_at.desc');
    if (Array.isArray(data)) setReservations(data);
  };

  useEffect(() => {
    pingSupabase().then((ok) => {
      setDbConnected(ok);
      if (ok) loadReservations();
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_DISHES_KEY, JSON.stringify(customDishes));
    } catch {
      // ignore
    }
  }, [customDishes]);

  useEffect(() => {
    try {
      localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
    } catch {
      // ignore
    }
  }, [rooms]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === getSavedAdminPassword()) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError(ui.wrongPin);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setUnlocked(false);
    setPin('');
  };

  const toggleRoomStatus = (id) => {
    setRooms((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status: r.status === 'available' ? 'booked' : 'available',
              bookedUntil: r.status === 'available' ? '22:00' : null,
            }
          : r,
      ),
    );
  };

  if (!unlocked) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b1f13] px-4 text-brand-cream">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-35" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-gold/20 blur-3xl" />

        <div className="relative z-10 w-full max-w-md rounded-[2rem] border border-white/25 bg-[#0f3d21]/90 p-8 text-center shadow-2xl backdrop-blur-2xl">
          <div className="mx-auto mb-4 flex justify-center">
            <BrandIcon className="h-14 w-14" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-brand-gold-light">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Nazirabegim
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-white">{ui.gateTitle}</h1>
          <p className="mt-2 text-sm text-brand-cream/75">{ui.gateSub}</p>

          <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
            <input
              type="password"
              inputMode="numeric"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                setPinError('');
              }}
              placeholder={ui.pinPh}
              autoFocus
              className="h-12 w-full rounded-xl border border-white/25 bg-white/10 px-4 text-center font-mono text-lg tracking-[0.4em] text-white placeholder:tracking-normal placeholder:text-brand-cream/50 focus:border-brand-gold-light focus:outline-none"
            />
            {pinError && <p className="text-xs font-medium text-red-300">{pinError}</p>}
            <button type="submit" className="btn-gold w-full py-3.5 text-sm">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {ui.enterBtn}
            </button>
          </form>

          <Link
            to="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-cream/70 hover:text-brand-gold-light"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {ui.backSite}
          </Link>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'pos', label: ui.tabs.pos, icon: Receipt },
    { id: 'kassa', label: ui.tabs.kassa, icon: BarChart3 },
    { id: 'reservations', label: ui.tabs.reservations, icon: CalendarDays },
    { id: 'staff', label: ui.tabs.staff, icon: Users },
    { id: 'menu', label: ui.tabs.menu, icon: UtensilsCrossed },
    { id: 'rooms', label: ui.tabs.rooms, icon: DoorOpen },
  ];

  return (
    <div className="min-h-screen bg-[#0a1d12] text-brand-cream">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#0f3d21]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandIcon className="h-10 w-10" />
            <div>
              <h1 className="font-serif text-xl font-bold leading-none text-white">Nazirabegim</h1>
              <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-[0.25em] text-brand-gold-light">
                {ui.panelTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {dbConnected !== null && (
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold md:inline-flex ${
                  dbConnected
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${dbConnected ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`}
                />
                {dbConnected ? 'Supabase: Ulangan' : 'Supabase: Offline'}
              </span>
            )}
            <LanguageSwitcher variant="transparent" />
            <Link
              to="/"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-brand-cream transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.backSite}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/15 px-3.5 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/30"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.logout}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Workspace */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Section tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-brand-gold text-white shadow-lg shadow-brand-gold/30'
                    : 'border border-white/15 bg-white/5 text-brand-cream/80 hover:bg-white/15 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        {/* Tab 0: Admin Kassa POS (moved completely out of visitor site) */}
        {activeTab === 'pos' && (
          <div className="animate-fade-in overflow-hidden rounded-[2rem] shadow-2xl">
            <KassaSection />
          </div>
        )}

        {/* Tab 1: Kassa Analytics + Z-Report */}
        {activeTab === 'kassa' && (
          <div className="-mt-10 animate-fade-in">
            <SalesDashboard />
          </div>
        )}

        {/* Tab 2: Live Supabase Reservations */}
        {activeTab === 'reservations' && (
          <div className="animate-fade-in rounded-[2rem] border border-white/25 bg-[#0f3d21]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">{ui.resTitle}</h2>
                <p className="mt-1 text-xs text-brand-cream/70">{reservations.length} ta</p>
              </div>
              <button type="button" onClick={loadReservations} className="btn-gold px-5 py-2.5 text-xs">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {ui.refresh}
              </button>
            </div>

            {reservations.length === 0 ? (
              <p className="rounded-2xl border border-white/15 bg-black/20 p-6 text-center text-sm text-brand-cream/75">
                {ui.resEmpty}
              </p>
            ) : (
              <ul className="grid gap-4 md:grid-cols-2">
                {reservations.map((res) => (
                  <li
                    key={res.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-white/20 bg-black/25 p-5"
                  >
                    <div className="space-y-1 text-sm">
                      <h3 className="font-serif text-lg font-bold text-white">{res.name}</h3>
                      <p className="font-mono text-xs text-brand-gold-light">{res.phone}</p>
                      <p className="text-xs text-brand-cream/85">
                        {res.date} · {res.time} · <strong>{res.guests}</strong> kishi
                        {res.room_name ? ` · ${res.room_name}` : ''}
                      </p>
                      {res.notes && <p className="text-xs italic text-brand-cream/65">{res.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await supabaseDelete('reservations', `id=eq.${res.id}`);
                        setReservations((prev) => prev.filter((r) => r.id !== res.id));
                      }}
                      aria-label="Delete reservation"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 2: Staff & Daily Payroll */}
        {activeTab === 'staff' && (
          <div className="-mt-10 animate-fade-in">
            <StaffPayroll />
          </div>
        )}

        {/* Tab 3: Menu Manager (Add / Delete custom dishes) */}
        {activeTab === 'menu' && (
          <div className="animate-fade-in rounded-[2rem] border border-white/25 bg-[#0f3d21]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">{ui.customDishesTitle}</h2>
                <p className="mt-1 text-xs text-brand-cream/70">{customDishes.length} ta</p>
              </div>
              <button type="button" onClick={() => setAddDishOpen(true)} className="btn-gold px-5 py-2.5 text-sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                {ui.addDishBtn}
              </button>
            </div>

            {customDishes.length === 0 ? (
              <p className="rounded-2xl border border-white/15 bg-black/20 p-6 text-center text-sm text-brand-cream/75">
                {ui.noCustomDishes}
              </p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {customDishes.map((dish) => (
                  <li
                    key={dish.id}
                    className="flex items-center gap-3.5 rounded-2xl border border-white/20 bg-black/25 p-3.5"
                  >
                    <SmartImage src={dish.image} alt={dish.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-serif text-base font-bold text-white">{dish.name}</h3>
                      <p className="text-xs text-brand-cream/70">{t.menu.categories[dish.category] ?? dish.category}</p>
                      <p className="mt-0.5 text-sm font-semibold text-brand-gold-light">{formatPrice(dish.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCustomDishes((prev) => prev.filter((d) => d.id !== dish.id))}
                      aria-label={`Delete ${dish.name}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 4: Rooms Availability Manager */}
        {activeTab === 'rooms' && (
          <div className="animate-fade-in rounded-[2rem] border border-white/25 bg-[#0f3d21]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="mb-6 border-b border-white/15 pb-5">
              <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">{ui.roomsTitle}</h2>
              <p className="mt-1 text-xs text-brand-cream/75 sm:text-sm">{ui.roomsSub}</p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => {
                const isFree = room.status === 'available';
                const name = room.names[lang] ?? room.names.en;
                return (
                  <li
                    key={room.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/20 bg-black/25 p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-bold text-white">{name}</h3>
                        <p className="text-xs font-semibold text-brand-gold-light">
                          {formatPrice(room.pricePerHour)} {roomsUi.perHour}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          isFree
                            ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                            : 'bg-red-500/20 text-red-200 border border-red-400/40'
                        }`}
                      >
                        {isFree ? <CheckCircle2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                        {isFree ? roomsUi.available : roomsUi.booked}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleRoomStatus(room.id)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all ${
                        isFree
                          ? 'border border-red-400/40 bg-red-500/15 text-red-200 hover:bg-red-500/30'
                          : 'btn-gold py-2.5 text-xs'
                      }`}
                    >
                      {isFree ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      {isFree ? ui.makeBooked : ui.makeFree}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </main>

      <AddDishModal
        isOpen={addDishOpen}
        onClose={() => setAddDishOpen(false)}
        onAdd={(dish) => {
          setCustomDishes((prev) => [dish, ...prev]);
          supabaseInsert('custom_dishes', {
            name: dish.name,
            category: dish.category,
            description: dish.description,
            price: dish.price,
            image: dish.image,
          });
        }}
      />
    </div>
  );
}

