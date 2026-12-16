import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  Eye,
  EyeOff,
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
  X,
} from 'lucide-react';
import KassaSection from '../components/KassaSection';
import SalesDashboard from '../components/SalesDashboard';
import StaffPayroll from '../components/StaffPayroll';
import TableBillPanel from '../components/admin/TableBillPanel';
import AddDishModal from '../components/ui/AddDishModal';
import PlasticCardBox from '../components/ui/PlasticCardBox';
import ReceiptCard from '../components/ui/ReceiptCard';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import { BrandIcon } from '../components/ui/Logo';
import SmartImage from '../components/ui/SmartImage';
import { Link } from '../router';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { INITIAL_ROOMS, ROOMS_UI } from '../data/roomsData';
import { categories, formatPrice, menuItems } from '../data/menuData';
import { DISH_TRANSLATIONS } from '../data/contentTranslations';
import { unsplash } from '../data/images';
import { supabaseDelete, supabaseInsert, supabaseSelect } from '../lib/supabase';
import {
  clearAdminSession,
  isAdminUnlocked,
  unlockAdminSession,
  verifyAdminCredentials,
} from '../utils/adminAuth';

const ROOM_PHOTOS = [
  unsplash('photo-1517248135467-4c7edcad34c4', 1000),
  unsplash('photo-1414235077428-338989a2e8c0', 1000),
  unsplash('photo-1555396273-367ea4eb4db5', 1000),
  unsplash('photo-1559339352-11d035aa65de', 1000),
  unsplash('photo-1544148103-0773bf10d330', 1000),
];

const CUSTOM_DISHES_KEY = 'nazirabegim_custom_dishes';
const HIDDEN_DISHES_KEY = 'nazirabegim_hidden_dishes';
const ROOMS_KEY = 'nazirabegim_rooms';
const RESERVATIONS_KEY = 'nazirabegim_reservations';

const ADMIN_UI = {
  uz: {
    gateTitle: 'Admin Panelga Kirish',
    gateSub: 'Admin login va parolini kiriting.',
    loginPh: 'Login (admin)',
    pinPh: 'Parol (admin123)',
    enterBtn: 'Kirish',
    wrongPin: 'Login yoki parol notoʻgʻri.',
    backSite: 'Saytga qaytish',
    panelTitle: 'Admin Panel',
    logout: 'Chiqish',
    tabs: {
      pos: 'Kassa (POS)',
      kassa: 'Kunlik Atchot',
      reservations: 'Bronlar',
      staff: 'Ishchilar va Maosh',
      menu: 'Menyu (Taom qoʻshish)',
      rooms: 'Xonalar holati',
    },
    resTitle: 'Kelgan stol va xona bronlari',
    resEmpty: 'Hozircha bronlar yoʻq. Saytda bron qiling va "Yangilash" ni bosing.',
    refresh: 'Yangilash',
    addDishBtn: 'Yangi taom qoʻshish',
    customDishesTitle: 'Qoʻshilgan taomlar',
    noCustomDishes: 'Hozircha yangi taom qoʻshilmagan. Yuqoridagi tugma orqali qoʻshing — asosiy saytda darhol koʻrinadi.',
    roomsTitle: 'VIP Xonalarni boshqarish',
    roomsSub: 'Xonani qoʻshing, oʻchiring yoki bir bosishda "Boʻsh" / "Band" holatiga oʻtkazing.',
    addRoomBtn: 'Yangi xona qoʻshish',
    roomNamePh: 'Xona nomi (masalan, Andijon VIP)',
    roomCapPh: 'Sigʻimi (masalan, 8–12)',
    roomPricePh: 'Narxi (so\'m / soat)',
    saveRoomBtn: 'Qoʻshish',
    makeFree: 'Boʻshatish',
    makeBooked: 'Band qilish',
  },
  ru: {
    gateTitle: 'Вход в Админ-панель',
    gateSub: 'Введите логин и пароль администратора.',
    loginPh: 'Логин (admin)',
    pinPh: 'Пароль (admin123)',
    enterBtn: 'Войти',
    wrongPin: 'Неверный логин или пароль.',
    backSite: 'На сайт',
    panelTitle: 'Админ-панель',
    logout: 'Выйти',
    tabs: {
      pos: 'Касса (POS)',
      kassa: 'Дневной отчёт',
      reservations: 'Брони',
      staff: 'Сотрудники и оплата',
      menu: 'Меню (Добавить блюдо)',
      rooms: 'Статус комнат',
    },
    resTitle: 'Поступившие бронирования',
    resEmpty: 'Пока нет броней. Оформите бронь на сайте и нажмите «Обновить».',
    refresh: 'Обновить',
    addDishBtn: 'Добавить блюдо',
    customDishesTitle: 'Добавленные блюда',
    noCustomDishes: 'Пока нет добавленных блюд. Добавьте блюдо — оно сразу появится на основном сайте.',
    roomsTitle: 'Управление VIP-комнатами',
    roomsSub: 'Добавляйте, удаляйте комнаты или переключайте статус «Свободна / Занята».',
    addRoomBtn: 'Добавить комнату',
    roomNamePh: 'Название (например, Андижан VIP)',
    roomCapPh: 'Вместимость (например, 8–12)',
    roomPricePh: 'Цена (so\'m / час)',
    saveRoomBtn: 'Добавить',
    makeFree: 'Освободить',
    makeBooked: 'Забронировать',
  },
  en: {
    gateTitle: 'Admin Panel Login',
    gateSub: 'Enter admin login and password.',
    loginPh: 'Login (admin)',
    pinPh: 'Password (admin123)',
    enterBtn: 'Sign In',
    wrongPin: 'Incorrect login or password.',
    backSite: 'Back to Site',
    panelTitle: 'Admin Panel',
    logout: 'Log Out',
    tabs: {
      pos: 'Kassa (POS)',
      kassa: 'Daily Report',
      reservations: 'Reservations',
      staff: 'Staff & Wages',
      menu: 'Menu Manager',
      rooms: 'Rooms Status',
    },
    resTitle: 'Incoming Reservations',
    resEmpty: 'No reservations yet. Submit a booking on the site and click Refresh.',
    refresh: 'Refresh',
    addDishBtn: 'Add New Dish',
    customDishesTitle: 'Custom Added Dishes',
    noCustomDishes: 'No custom dishes added yet. Add a dish and it appears live on the public menu.',
    roomsTitle: 'Manage VIP Rooms',
    roomsSub: 'Add, delete, or toggle any room between Available and Booked.',
    addRoomBtn: 'Add Room',
    roomNamePh: 'Room name (e.g. Andijan VIP)',
    roomCapPh: 'Capacity (e.g. 8–12)',
    roomPricePh: 'Price (so\'m / hour)',
    saveRoomBtn: 'Add',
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
  const { recordOrder } = useCart();
  const ui = ADMIN_UI[lang] ?? ADMIN_UI.en;
  const roomsUi = ROOMS_UI[lang] ?? ROOMS_UI.en;

  const [unlocked, setUnlocked] = useState(isAdminUnlocked);
  const [loginInput, setLoginInput] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('kassa'); // 'kassa' | 'staff' | 'menu' | 'rooms'

  const [customDishes, setCustomDishes] = useState(() => readStorage(CUSTOM_DISHES_KEY, []));
  const [hiddenDishIds, setHiddenDishIds] = useState(() => readStorage(HIDDEN_DISHES_KEY, []));
  const [menuCatFilter, setMenuCatFilter] = useState('all');
  const [rooms, setRooms] = useState(() => readStorage(ROOMS_KEY, INITIAL_ROOMS));
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomCap, setRoomCap] = useState('6–10');
  const [roomPrice, setRoomPrice] = useState('');
  const [reservations, setReservations] = useState(() => readStorage(RESERVATIONS_KEY, []));
  const [addDishOpen, setAddDishOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [releaseRoomTarget, setReleaseRoomTarget] = useState(null);

  const loadReservations = async () => {
    const localList = readStorage(RESERVATIONS_KEY, []);
    const { data } = await supabaseSelect('reservations', 'select=*&order=created_at.desc');

    if (Array.isArray(data) && data.length > 0) {
      // Merge Supabase rows + any local-only rows without duplicating
      const sbIds = new Set(data.map((r) => String(r.id)));
      const localOnly = localList.filter((r) => !sbIds.has(String(r.supabaseId || r.id)));
      const merged = [
        ...data.map((r) => {
          const match = localList.find((l) => String(l.supabaseId || l.id) === String(r.id));
          return {
            ...r,
            status: match?.status || 'new',
            billItems: match?.billItems || [],
            roomHours: match?.roomHours || 0,
            includeService: match?.includeService || false,
            paid: match?.paid || false,
            payMethod: match?.payMethod || 'cash',
            orderNumber: match?.orderNumber || null,
            paidAt: match?.paidAt || null,
          };
        }),
        ...localOnly,
      ];
      setReservations(merged);
      try {
        localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(merged));
      } catch {
        // ignore
      }
    } else {
      setReservations(localList);
    }
  };

  useEffect(() => {
    if (isAdminUnlocked()) setUnlocked(true);
    loadReservations();
    const onStorage = (e) => {
      if (e.key === RESERVATIONS_KEY) setReservations(readStorage(RESERVATIONS_KEY, []));
      if (e.key === ROOMS_KEY) setRooms(readStorage(ROOMS_KEY, INITIAL_ROOMS));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updateReservationFields = (id, patch) => {
    setReservations((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, ...patch } : r));
      try {
        localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleCheckoutTable = ({
    reservation,
    items,
    subtotal,
    serviceFee,
    total,
    method,
    paymentLabel,
    alreadyPaid,
  }) => {
    const nowTime = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const orderNumber =
      reservation.orderNumber || `NZ-${String(Math.floor(1000 + Math.random() * 9000))}`;

    if (!alreadyPaid) {
      recordOrder({
        orderNumber,
        customerName: `${reservation.name}${reservation.room_name ? ` (${reservation.room_name})` : ''}`,
        method,
        total,
        time: nowTime,
      });
      updateReservationFields(reservation.id, {
        paid: true,
        status: 'confirmed',
        orderNumber,
        payMethod: method,
        paidAt: nowTime,
      });
    }

    setActiveReceipt({
      orderNumber,
      time: reservation.paidAt || nowTime,
      customerName: reservation.name,
      tableOrAddress: reservation.room_name || `${reservation.date} · ${reservation.time}`,
      paymentLabel,
      items,
      subtotal,
      serviceFee,
      deliveryFee: 0,
      total,
    });
  };

  const toggleConfirmReservation = (id) => {
    setReservations((prev) => {
      const next = prev.map((r) =>
        r.id === id ? { ...r, status: r.status === 'confirmed' ? 'new' : 'confirmed' } : r,
      );
      try {
        localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const deleteReservation = async (res) => {
    if (typeof res.id === 'number' || res.supabaseId) {
      await supabaseDelete('reservations', `id=eq.${res.supabaseId || res.id}`);
    }
    setReservations((prev) => {
      const next = prev.filter((r) => r.id !== res.id);
      try {
        localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_DISHES_KEY, JSON.stringify(customDishes));
    } catch {
      // ignore
    }
  }, [customDishes]);

  useEffect(() => {
    try {
      localStorage.setItem(HIDDEN_DISHES_KEY, JSON.stringify(hiddenDishIds));
    } catch {
      // ignore
    }
  }, [hiddenDishIds]);

  useEffect(() => {
    try {
      localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
    } catch {
      // ignore
    }
  }, [rooms]);

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (verifyAdminCredentials(loginInput, pin)) {
      unlockAdminSession();
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError(ui.wrongPin);
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    setUnlocked(false);
    setLoginInput('');
    setPin('');
  };

  const getRoomOccupancyInfo = (room) => {
    const roomNames = Object.values(room.names || {})
      .filter(Boolean)
      .map((n) => n.toLowerCase());
    const matchedRes = reservations.find(
      (res) => res.room_name && roomNames.includes(res.room_name.toLowerCase()),
    );
    const billItems = matchedRes?.billItems || [];
    const dishesCount = billItems.reduce((sum, item) => sum + item.qty, 0);
    const dishesTotal = billItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const fallbackGuests = parseInt(String(room.capacity || '4'), 10) || 4;
    const guestsCount = Number(matchedRes?.guests) || room.currentGuests || fallbackGuests;

    return {
      matchedRes,
      guestsCount,
      billItems,
      dishesCount,
      dishesTotal,
    };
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

  const handleAddRoom = (e) => {
    e.preventDefault();
    const priceNum = Number(String(roomPrice).replace(/\D/g, ''));
    if (!roomName.trim() || !priceNum) return;
    const cleanName = roomName.trim();
    const newRoom = {
      id: `room-${Date.now()}`,
      status: 'available',
      bookedUntil: null,
      capacity: roomCap.trim() || '6–10',
      pricePerHour: priceNum,
      image: ROOM_PHOTOS[rooms.length % ROOM_PHOTOS.length],
      names: { uz: cleanName, ru: cleanName, en: cleanName },
      descriptions: {
        uz: `${cleanName} — Nazirabegim restoranining qulay va shinam VIP xonasi.`,
        ru: `${cleanName} — уютная VIP-комната ресторана Nazirabegim.`,
        en: `${cleanName} — cozy private VIP room at Nazirabegim.`,
      },
      amenities: {
        uz: ['Konditsioner', 'Wi-Fi', 'Shaxsiy ofitsiant'],
        ru: ['Кондиционер', 'Wi-Fi', 'Личный официант'],
        en: ['Air Conditioning', 'Wi-Fi', 'Private Waiter'],
      },
    };
    setRooms((prev) => [newRoom, ...prev]);
    setRoomName('');
    setRoomPrice('');
    setShowAddRoom(false);
  };

  const deleteRoom = (id) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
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

          <form onSubmit={handlePinSubmit} className="mt-6 space-y-3.5">
            <input
              type="text"
              value={loginInput}
              onChange={(e) => {
                setLoginInput(e.target.value);
                setPinError('');
              }}
              placeholder={ui.loginPh}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              autoFocus
              className="h-12 w-full rounded-xl border border-white/25 bg-white/10 px-4 text-sm text-white placeholder:text-brand-cream/50 focus:border-brand-gold-light focus:outline-none"
            />
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setPinError('');
                }}
                placeholder={ui.pinPh}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="h-12 w-full rounded-xl border border-white/25 bg-white/10 pl-4 pr-11 text-sm text-white placeholder:text-brand-cream/50 focus:border-brand-gold-light focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-brand-cream/70 hover:bg-white/10 hover:text-white"
              >
                {showPin ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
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

  const bookedRooms = rooms.filter((r) => r.status === 'booked');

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
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandIcon className="h-8 w-8 shrink-0 sm:h-10 sm:w-10" />
            <div className="min-w-0">
              <h1 className="truncate font-serif text-lg font-bold leading-none text-white sm:text-xl">Nazirabegim</h1>
              <span className="mt-0.5 inline-block text-[9px] font-semibold uppercase tracking-[0.2em] text-brand-gold-light sm:mt-1 sm:text-[10px] sm:tracking-[0.25em]">
                {ui.panelTitle}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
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
      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
        {/* Section tabs — horizontally swipeable on phones */}
        <div className="no-scrollbar -mx-3 mb-6 flex flex-nowrap gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:mb-8 sm:flex-wrap sm:overflow-visible sm:px-0">
          {tabs.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all sm:px-5 sm:py-2.5 sm:text-sm ${active
                  ? 'bg-brand-gold text-white shadow-lg shadow-brand-gold/30'
                  : 'border border-white/15 bg-white/5 text-brand-cream/80 hover:bg-white/15 hover:text-white'
                  }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
                {id === 'reservations' && reservations.length > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${active ? 'bg-brand-green text-brand-cream' : 'bg-brand-gold text-white'
                      }`}
                  >
                    {reservations.length}
                  </span>
                )}
                {id === 'rooms' && bookedRooms.length > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${active ? 'bg-red-600 text-white' : 'bg-red-500/85 text-white'
                      }`}
                  >
                    {bookedRooms.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 0: Admin Kassa POS (Boss card editable directly inside Kassa) */}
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
                {reservations.map((res) => {
                  const isConfirmed = res.status === 'confirmed';
                  return (
                    <li
                      key={res.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-white/20 bg-black/25 p-5 transition-colors hover:border-brand-gold/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1.5 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-xl font-bold text-white">{res.name}</h3>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${isConfirmed
                                ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                                : 'border border-amber-400/40 bg-amber-500/20 text-amber-200'
                                }`}
                            >
                              {isConfirmed
                                ? lang === 'ru'
                                  ? 'Подтверждено'
                                  : lang === 'en'
                                    ? 'Confirmed'
                                    : 'Tasdiqlangan'
                                : lang === 'ru'
                                  ? 'Новая бронь'
                                  : lang === 'en'
                                    ? 'New'
                                    : 'Yangi bron'}
                            </span>
                          </div>
                          <a
                            href={`tel:${res.phone.replace(/\s/g, '')}`}
                            className="inline-block font-mono text-sm font-semibold text-brand-gold-light hover:underline"
                          >
                            {res.phone}
                          </a>
                          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                            <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono font-semibold text-white">
                              📅 {res.date}
                            </span>
                            <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono font-semibold text-brand-gold-light">
                              🕒 {res.time}
                            </span>
                            <span className="rounded-lg bg-white/10 px-2.5 py-1 font-semibold text-emerald-200">
                              👥 {res.guests} {roomsUi.guests}
                            </span>
                            {res.room_name && (
                              <span className="rounded-lg border border-brand-gold/40 bg-brand-gold/20 px-2.5 py-1 font-semibold text-brand-gold-light">
                                🚪 {res.room_name}
                              </span>
                            )}
                          </div>
                          {res.notes && <p className="pt-1 text-xs italic text-brand-cream/75">“{res.notes}”</p>}
                        </div>

                        <button
                          type="button"
                          onClick={() => deleteReservation(res)}
                          aria-label="Delete reservation"
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-red-300 hover:bg-red-500/20"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      {/* Per-table dish counter & bill calculator */}
                      <TableBillPanel
                        reservation={res}
                        allDishes={[
                          ...customDishes,
                          ...menuItems.filter((d) => !hiddenDishIds.includes(d.id)),
                        ]}
                        rooms={rooms}
                        onUpdateReservation={updateReservationFields}
                        onCheckoutTable={handleCheckoutTable}
                      />

                      <button
                        type="button"
                        onClick={() => toggleConfirmReservation(res.id)}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all ${isConfirmed
                          ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                          : 'btn-gold py-2.5 text-xs'
                          }`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        {isConfirmed
                          ? lang === 'ru'
                            ? 'Подтверждено ✓'
                            : lang === 'en'
                              ? 'Confirmed ✓'
                              : 'Tasdiqlangan ✓'
                          : lang === 'ru'
                            ? 'Подтвердить бронь'
                            : lang === 'en'
                              ? 'Confirm Booking'
                              : 'Bronni tasdiqlash'}
                      </button>
                    </li>
                  );
                })}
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

        {/* Tab 3: Full Menu Manager (View all dishes, filter by category, add/delete) */}
        {activeTab === 'menu' && (() => {
          const visibleBase = menuItems.filter((d) => !hiddenDishIds.includes(d.id));
          const allAdminDishes = [...customDishes, ...visibleBase];
          const filteredAdminDishes =
            menuCatFilter === 'all'
              ? allAdminDishes
              : allAdminDishes.filter((d) => d.category === menuCatFilter);

          return (
            <div className="animate-fade-in rounded-[2rem] border border-white/25 bg-[#0f3d21]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">{t.menu.title}</h2>
                  <p className="mt-1 text-xs text-brand-cream/70">
                    {filteredAdminDishes.length} / {allAdminDishes.length} ta
                  </p>
                </div>
                <button type="button" onClick={() => setAddDishOpen(true)} className="btn-gold px-5 py-2.5 text-sm">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {ui.addDishBtn}
                </button>
              </div>

              {/* Category filter pills */}
              <div className="mb-6 flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const active = menuCatFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setMenuCatFilter(cat.id)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${active
                        ? 'bg-brand-gold text-white shadow'
                        : 'border border-white/15 bg-white/5 text-brand-cream/80 hover:bg-white/15 hover:text-white'
                        }`}
                    >
                      {t.menu.categories[cat.id] ?? cat.label}
                    </button>
                  );
                })}
              </div>

              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAdminDishes.map((dish) => {
                  const displayName = DISH_TRANSLATIONS[lang]?.[dish.id]?.name ?? dish.name;
                  return (
                    <li
                      key={dish.id}
                      className="flex items-center gap-3.5 rounded-2xl border border-white/20 bg-black/25 p-3.5 transition-colors hover:border-brand-gold/50"
                    >
                      <SmartImage
                        src={dish.image}
                        alt={displayName}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-serif text-base font-bold text-white">{displayName}</h3>
                        <p className="text-xs text-brand-cream/70">
                          {t.menu.categories[dish.category] ?? dish.category}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-brand-gold-light">
                          {formatPrice(dish.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (dish.isCustom) {
                            setCustomDishes((prev) => prev.filter((d) => d.id !== dish.id));
                          } else {
                            setHiddenDishIds((prev) => [...prev, dish.id]);
                          }
                        }}
                        aria-label={`Delete ${displayName}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })()}

        {/* Tab 4: Rooms Availability Manager (Add / Delete / Toggle Boʻsh-Band) */}
        {activeTab === 'rooms' && (
          <div className="animate-fade-in rounded-[2rem] border border-white/25 bg-[#0f3d21]/85 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
              <div>
                <h2 className="font-serif text-2xl font-bold text-white sm:text-3xl">{ui.roomsTitle}</h2>
                <p className="mt-1 text-xs text-brand-cream/75 sm:text-sm">{ui.roomsSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddRoom((v) => !v)}
                className="btn-gold px-5 py-2.5 text-sm"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {ui.addRoomBtn}
              </button>
            </div>

            {showAddRoom && (
              <form
                onSubmit={handleAddRoom}
                className="mb-6 grid animate-fade-in gap-3 rounded-2xl border border-white/25 bg-black/25 p-4 backdrop-blur-md sm:grid-cols-4"
              >
                <input
                  type="text"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder={ui.roomNamePh}
                  required
                  className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-brand-cream/55 focus:border-brand-gold-light focus:outline-none"
                />
                <input
                  type="text"
                  value={roomCap}
                  onChange={(e) => setRoomCap(e.target.value)}
                  placeholder={ui.roomCapPh}
                  className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-brand-cream/55 focus:border-brand-gold-light focus:outline-none"
                />
                <input
                  type="number"
                  min="50000"
                  step="50000"
                  value={roomPrice}
                  onChange={(e) => setRoomPrice(e.target.value)}
                  placeholder={ui.roomPricePh}
                  required
                  className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-brand-cream/55 focus:border-brand-gold-light focus:outline-none"
                />
                <button type="submit" className="btn-gold py-2.5 text-sm">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {ui.saveRoomBtn}
                </button>
              </form>
            )}

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => {
                const isFree = room.status === 'available';
                const name = room.names[lang] ?? room.names.en;
                const occ = !isFree ? getRoomOccupancyInfo(room) : null;
                return (
                  <li
                    key={room.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/20 bg-black/25 p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate font-serif text-lg font-bold text-white">{name}</h3>
                          <p className="text-xs font-semibold text-brand-gold-light">
                            {formatPrice(room.pricePerHour)} {roomsUi.perHour} · {room.capacity} {roomsUi.guests}
                          </p>
                          {!isFree && room.bookedUntil && (
                            <p className="mt-1 inline-flex items-center gap-1 rounded bg-red-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-red-200">
                              🕒 {roomsUi.busyUntil} {room.bookedUntil}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${isFree
                              ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                              : 'border border-red-400/40 bg-red-500/20 text-red-200'
                              }`}
                          >
                            {isFree ? <CheckCircle2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                            {isFree ? roomsUi.available : roomsUi.booked}
                          </span>
                          <button
                            type="button"
                            onClick={() => deleteRoom(room.id)}
                            aria-label={`Delete ${name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-300/80 transition-colors hover:bg-red-500/20 hover:text-red-200"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Live occupancy summary: guests & ordered dishes */}
                      {!isFree && occ && (
                        <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-white/5 p-2.5 text-xs">
                          <div className="flex items-center gap-2 rounded-lg bg-black/25 px-2.5 py-2">
                            <Users className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="text-[10px] text-brand-cream/60">
                                {lang === 'ru' ? 'Гостей' : lang === 'en' ? 'Guests' : 'Mehmonlar'}
                              </p>
                              <p className="font-mono font-bold text-white">
                                {occ.guestsCount} {roomsUi.guests}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 rounded-lg bg-black/25 px-2.5 py-2">
                            <UtensilsCrossed className="h-4 w-4 shrink-0 text-brand-gold-light" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="text-[10px] text-brand-cream/60">
                                {lang === 'ru' ? 'Заказано' : lang === 'en' ? 'Ordered' : 'Buyurtma'}
                              </p>
                              <p className="font-mono font-bold text-brand-gold-light">
                                {occ.dishesCount}{' '}
                                {lang === 'ru' ? 'блюд' : lang === 'en' ? 'dishes' : 'ta taom'}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => (isFree ? toggleRoomStatus(room.id) : setReleaseRoomTarget(room))}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all ${isFree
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

      {activeReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveReceipt(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto pt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveReceipt(null)}
              aria-label="Close receipt"
              className="absolute right-2 top-0 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <ReceiptCard
              receipt={activeReceipt}
              orderType="dine-in"
              onNewOrder={() => setActiveReceipt(null)}
            />
          </div>
        </div>
      )}

      {/* Pre-release room summary modal (shows guests & ordered dishes before freeing) */}
      {releaseRoomTarget && (() => {
        const roomNameText = releaseRoomTarget.names[lang] ?? releaseRoomTarget.names.en;
        const occ = getRoomOccupancyInfo(releaseRoomTarget);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setReleaseRoomTarget(null)}
          >
            <div
              className="relative max-h-[90dvh] w-full max-w-md animate-zoom-in overflow-y-auto rounded-[1.75rem] border border-white/25 bg-[#0f3d21]/95 p-5 text-brand-cream shadow-2xl backdrop-blur-2xl sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setReleaseRoomTarget(null)}
                aria-label="Close"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-brand-cream hover:bg-white/20"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/15 px-3 py-1 text-[11px] font-bold text-brand-gold-light">
                <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                {lang === 'ru'
                  ? 'Перед освобождением комнаты'
                  : lang === 'en'
                    ? 'Before Freeing Room'
                    : 'Xonani boʻshatishdan oldin'}
              </span>

              <h3 className="mt-3 font-serif text-2xl font-bold text-white">{roomNameText}</h3>
              <p className="mt-0.5 text-xs text-brand-gold-light">
                {formatPrice(releaseRoomTarget.pricePerHour)} {roomsUi.perHour}
                {releaseRoomTarget.bookedUntil ? ` · 🕒 ${releaseRoomTarget.bookedUntil}` : ''}
              </p>

              {occ.matchedRes && (
                <div className="mt-3 rounded-xl border border-white/15 bg-black/25 px-3.5 py-2 text-xs">
                  <span className="font-semibold text-white">{occ.matchedRes.name}</span>
                  {occ.matchedRes.phone && (
                    <span className="ml-2 font-mono text-brand-gold-light">{occ.matchedRes.phone}</span>
                  )}
                </div>
              )}

              {/* Big summary cards: Guests + Ordered Dishes */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-3.5 text-center">
                  <Users className="mx-auto h-5 w-5 text-emerald-300" aria-hidden="true" />
                  <p className="mt-1.5 font-mono text-2xl font-extrabold text-white">
                    {occ.guestsCount}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-200">
                    {lang === 'ru'
                      ? 'человек в комнате'
                      : lang === 'en'
                        ? 'guests seated'
                        : 'kishi oʻtiribdi'}
                  </p>
                </div>

                <div className="rounded-2xl border border-brand-gold/40 bg-brand-gold/15 p-3.5 text-center">
                  <UtensilsCrossed className="mx-auto h-5 w-5 text-brand-gold-light" aria-hidden="true" />
                  <p className="mt-1.5 font-mono text-2xl font-extrabold text-white">
                    {occ.dishesCount}
                  </p>
                  <p className="text-[11px] font-semibold text-brand-gold-light">
                    {lang === 'ru'
                      ? 'заказанных блюд'
                      : lang === 'en'
                        ? 'ordered dishes'
                        : 'ta taom zakaz qilingan'}
                  </p>
                </div>
              </div>

              {/* Ordered dishes breakdown */}
              <div className="mt-4 rounded-2xl border border-white/15 bg-black/30 p-3.5">
                <p className="mb-2 text-xs font-bold text-brand-cream/80">
                  {lang === 'ru'
                    ? 'Список заказанных блюд:'
                    : lang === 'en'
                      ? 'Ordered dishes:'
                      : 'Zakaz qilingan taomlar:'}
                </p>
                {occ.billItems.length === 0 ? (
                  <p className="text-xs italic text-brand-cream/60">
                    {lang === 'ru'
                      ? 'Блюда не заказывались.'
                      : lang === 'en'
                        ? 'No dishes ordered yet.'
                        : 'Hali taom zakaz qilinmagan.'}
                  </p>
                ) : (
                  <>
                    <ul className="max-h-36 space-y-1.5 overflow-y-auto pr-1 text-xs">
                      {occ.billItems.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-2">
                          <span className="truncate text-white">
                            {item.name} <span className="text-brand-gold-light">×{item.qty}</span>
                          </span>
                          <span className="shrink-0 font-mono font-semibold text-brand-cream">
                            {formatPrice(item.price * item.qty)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2.5 flex items-center justify-between border-t border-white/15 pt-2 text-xs font-bold">
                      <span className="text-brand-cream/80">
                        {lang === 'ru' ? 'Итого по блюдам:' : lang === 'en' ? 'Dishes total:' : 'Taomlar jami:'}
                      </span>
                      <span className="font-mono text-sm text-brand-gold-light">
                        {formatPrice(occ.dishesTotal)}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Confirm / Cancel buttons */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setReleaseRoomTarget(null)}
                  className="rounded-full border border-white/25 bg-white/10 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {lang === 'ru' ? 'Отмена' : lang === 'en' ? 'Cancel' : 'Bekor qilish'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleRoomStatus(releaseRoomTarget.id);
                    setReleaseRoomTarget(null);
                  }}
                  className="btn-gold py-2.5 text-xs"
                >
                  <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                  {lang === 'ru' ? 'Да, освободить' : lang === 'en' ? 'Yes, Free Room' : 'Ha, boʻshatish'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

