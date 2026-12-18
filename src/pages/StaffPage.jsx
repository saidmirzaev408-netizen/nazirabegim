import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  DoorOpen,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Play,
  Plus,
  Square,
  Trash2,
  UserCheck,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import { BrandIcon } from '../components/ui/Logo';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import ReceiptCard from '../components/ui/ReceiptCard';
import TableBillPanel from '../components/admin/TableBillPanel';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { formatPrice, menuItems } from '../data/menuData';
import { INITIAL_ROOMS, ROOMS_UI } from '../data/roomsData';
import { supabaseSelect } from '../lib/supabase';
import {
  clearStaffSession,
  getSavedStaffId,
  isStaffUnlocked,
  unlockStaffSession,
  verifyStaffPin,
} from '../utils/staffAuth';

const STAFF_KEY = 'nazirabegim_staff_v2';
const ROOMS_KEY = 'nazirabegim_rooms';
const RESERVATIONS_KEY = 'nazirabegim_reservations';
const SHIFTS_KEY = 'nazirabegim_staff_shifts';
const TASKS_KEY = 'nazirabegim_staff_tasks';
const CUSTOM_DISHES_KEY = 'nazirabegim_custom_dishes';
const HIDDEN_DISHES_KEY = 'nazirabegim_hidden_dishes';

const FALLBACK_STAFF = [
  { id: 1, name: 'Rustam Karimov', role: 'chef', dailySalary: 300000, paidToday: false },
  { id: 2, name: 'Jasur Alimov', role: 'grill', dailySalary: 220000, paidToday: false },
  { id: 3, name: 'Madina Toshmatova', role: 'cashier', dailySalary: 160000, paidToday: false },
  { id: 4, name: 'Sardorbek Usmonov', role: 'waiter', dailySalary: 140000, paidToday: false },
  { id: 5, name: 'Nilufar Rahimova', role: 'waiter', dailySalary: 140000, paidToday: false },
  { id: 6, name: 'Olimjon Nazarov', role: 'baker', dailySalary: 190000, paidToday: false },
];

const DEFAULT_TASKS = {
  uz: [
    'Stollar va dasturxonlarni tozalab tayyorlash',
    'VIP xonalar tozaligi va konditsionerni tekshirish',
    'Choy, non va salat zaxirasini nazorat qilish',
    'Smena oxirida xizmat joyini tartibga keltirish',
  ],
  ru: [
    'Подготовить и протереть столы в зале',
    'Проверить чистоту и кондиционер в VIP-комнатах',
    'Проверить запас чая, лепёшек и салатов',
    'Навести порядок в конце смены',
  ],
  en: [
    'Prepare and sanitize dining hall tables',
    'Check cleanliness & AC in VIP rooms',
    'Verify stock of tea, bread, and fresh salads',
    'Tidy workstation before end of shift',
  ],
};

const STAFF_UI = {
  uz: {
    panelTitle: 'Ishchilar Paneli',
    gateTitle: 'Ishchilar Paneliga Kirish',
    gateSub: 'Oʻz ismingizni tanlang va xodim parolini kiriting.',
    selectLabel: 'Xodimni tanlang',
    pinPh: 'Parol (ishchi123)',
    enterBtn: 'Kirish',
    wrongPin: 'Parol notoʻgʻri. (Standart: ishchi123)',
    backSite: 'Saytga',
    logout: 'Chiqish',
    welcome: 'Xush kelibsiz',
    tabs: {
      shift: 'Smenam',
      rooms: 'Xonalar',
      reservations: 'Bronlar',
      tasks: 'Vazifalar',
    },
    shiftActive: 'Smena faol',
    shiftOff: 'Smena boshlanmagan',
    startShift: 'Smenani boshlash',
    endShift: 'Smenani tugatish',
    startedAt: 'Boshlandi',
    endedAt: 'Tugadi',
    mySalary: 'Mening bugungi maoshim',
    perDay: '/ kun',
    paid: 'Berildi ✓',
    pending: 'Kutilmoqda',
    salaryHint: 'Faqat sizning shaxsiy kunlik maoshingiz koʻrsatiladi.',
    busyRooms: 'Band xonalar',
    todayBookings: 'Bronlar',
    tasksDone: 'Vazifalar',
    roomsTitle: 'VIP Xonalar va Buyurtmalar',
    roomsSub: 'Band xonalarga taom qoʻshing va mehmonlar uchun chek chiqaring.',
    resTitle: 'Kelgan bronlar',
    resEmpty: 'Hozircha bronlar yoʻq.',
    confirmBtn: 'Tasdiqlash',
    confirmedBtn: 'Tasdiqlangan ✓',
    tasksTitle: 'Kunlik smena vazifalari',
    addTaskPh: 'Yangi vazifa qoʻshish…',
    addBtn: 'Qoʻshish',
    switchUser: 'Boshqa xodim',
    roles: {
      chef: 'Bosh oshpaz',
      grill: 'Shashlikchi',
      baker: 'Tandirchi',
      cashier: 'Kassir',
      waiter: 'Ofitsiant',
      admin: 'Administrator',
    },
  },
  ru: {
    panelTitle: 'Панель сотрудников',
    gateTitle: 'Вход для сотрудников',
    gateSub: 'Выберите своё имя и введите пароль сотрудника.',
    selectLabel: 'Выберите сотрудника',
    pinPh: 'Пароль (ishchi123)',
    enterBtn: 'Войти',
    wrongPin: 'Неверный пароль. (По умолчанию: ishchi123)',
    backSite: 'На сайт',
    logout: 'Выйти',
    welcome: 'Добро пожаловать',
    tabs: {
      shift: 'Смена',
      rooms: 'Комнаты',
      reservations: 'Брони',
      tasks: 'Задачи',
    },
    shiftActive: 'Смена активна',
    shiftOff: 'Смена не начата',
    startShift: 'Начать смену',
    endShift: 'Завершить смену',
    startedAt: 'Начало',
    endedAt: 'Конец',
    mySalary: 'Моя оплата за сегодня',
    perDay: '/ день',
    paid: 'Выдано ✓',
    pending: 'Ожидает',
    salaryHint: 'Отображается только ваша личная дневная ставка.',
    busyRooms: 'Занято комнат',
    todayBookings: 'Брони',
    tasksDone: 'Задачи',
    roomsTitle: 'VIP-комнаты и заказы',
    roomsSub: 'Добавляйте блюда в занятые комнаты и печатайте чек гостям.',
    resTitle: 'Поступившие брони',
    resEmpty: 'Пока нет бронирований.',
    confirmBtn: 'Подтвердить',
    confirmedBtn: 'Подтверждено ✓',
    tasksTitle: 'Задачи на смену',
    addTaskPh: 'Добавить новую задачу…',
    addBtn: 'Добавить',
    switchUser: 'Сменить сотрудника',
    roles: {
      chef: 'Шеф-повар',
      grill: 'Шашлычник',
      baker: 'Пекарь (тандыр)',
      cashier: 'Кассир',
      waiter: 'Официант',
      admin: 'Администратор',
    },
  },
  en: {
    panelTitle: 'Staff Panel',
    gateTitle: 'Staff Portal Login',
    gateSub: 'Select your name and enter the staff password.',
    selectLabel: 'Select employee',
    pinPh: 'Password (ishchi123)',
    enterBtn: 'Sign In',
    wrongPin: 'Incorrect password. (Default: ishchi123)',
    backSite: 'Site',
    logout: 'Log Out',
    welcome: 'Welcome',
    tabs: {
      shift: 'My Shift',
      rooms: 'Rooms',
      reservations: 'Bookings',
      tasks: 'Tasks',
    },
    shiftActive: 'On Shift',
    shiftOff: 'Off Shift',
    startShift: 'Start Shift',
    endShift: 'End Shift',
    startedAt: 'Started',
    endedAt: 'Ended',
    mySalary: "My Today's Wage",
    perDay: '/ day',
    paid: 'Paid ✓',
    pending: 'Pending',
    salaryHint: 'Only your personal daily wage is shown here.',
    busyRooms: 'Busy Rooms',
    todayBookings: 'Bookings',
    tasksDone: 'Tasks',
    roomsTitle: 'VIP Rooms & Orders',
    roomsSub: 'Add dishes to occupied rooms and print guest receipts.',
    resTitle: 'Incoming Bookings',
    resEmpty: 'No reservations yet.',
    confirmBtn: 'Confirm',
    confirmedBtn: 'Confirmed ✓',
    tasksTitle: 'Daily Shift Checklist',
    addTaskPh: 'Add a new task…',
    addBtn: 'Add',
    switchUser: 'Switch staff',
    roles: {
      chef: 'Head Chef',
      grill: 'Grill Master',
      baker: 'Tandoor Baker',
      cashier: 'Cashier',
      waiter: 'Waiter',
      admin: 'Manager',
    },
  },
};

function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function readStaffList() {
  const saved = readStorage(STAFF_KEY, null);
  return Array.isArray(saved?.list) && saved.list.length > 0 ? saved.list : FALLBACK_STAFF;
}

function formatDuration(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function StaffPage() {
  const { lang } = useLanguage();
  const { recordOrder } = useCart();
  const ui = STAFF_UI[lang] ?? STAFF_UI.en;
  const roomsUi = ROOMS_UI[lang] ?? ROOMS_UI.en;

  const [staffList, setStaffList] = useState(readStaffList);
  const [unlocked, setUnlocked] = useState(isStaffUnlocked);
  const [selectedId, setSelectedId] = useState(() => getSavedStaffId() || String(readStaffList()[0]?.id || '1'));
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState('shift'); // 'shift' | 'rooms' | 'reservations' | 'tasks'

  const [rooms, setRooms] = useState(() => readStorage(ROOMS_KEY, INITIAL_ROOMS));
  const [roomFilter, setRoomFilter] = useState('all');
  const [reservations, setReservations] = useState(() => readStorage(RESERVATIONS_KEY, []));
  const [customDishes] = useState(() => readStorage(CUSTOM_DISHES_KEY, []));
  const [hiddenDishIds] = useState(() => readStorage(HIDDEN_DISHES_KEY, []));
  const [activeReceipt, setActiveReceipt] = useState(null);

  const [now, setNow] = useState(() => Date.now());
  const [shifts, setShifts] = useState(() => readStorage(SHIFTS_KEY, {}));
  const [tasksState, setTasksState] = useState(() => {
    const today = getTodayKey();
    const saved = readStorage(TASKS_KEY, null);
    if (saved?.date === today && Array.isArray(saved.list)) return saved;
    const defaults = (DEFAULT_TASKS[lang] ?? DEFAULT_TASKS.uz).map((text, i) => ({
      id: `t-${i + 1}`,
      text,
      done: false,
    }));
    return { date: today, list: defaults };
  });
  const [newTaskText, setNewTaskText] = useState('');

  // Tick live clock & elapsed shift timer every second
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync rooms, reservations, and staff list live across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === ROOMS_KEY) setRooms(readStorage(ROOMS_KEY, INITIAL_ROOMS));
      if (e.key === RESERVATIONS_KEY) setReservations(readStorage(RESERVATIONS_KEY, []));
      if (e.key === STAFF_KEY) setStaffList(readStaffList());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Also pull reservations from Supabase on mount
  useEffect(() => {
    supabaseSelect('reservations', 'select=*&order=created_at.desc').then(({ data }) => {
      if (Array.isArray(data) && data.length > 0) {
        const local = readStorage(RESERVATIONS_KEY, []);
        const sbIds = new Set(data.map((r) => String(r.id)));
        const localOnly = local.filter((r) => !sbIds.has(String(r.supabaseId || r.id)));
        const merged = [
          ...data.map((r) => {
            const match = local.find((l) => String(l.supabaseId || l.id) === String(r.id));
            return { ...r, status: match?.status || 'new', billItems: match?.billItems || [] };
          }),
          ...localOnly,
        ];
        setReservations(merged);
      }
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ROOMS_KEY, JSON.stringify(rooms));
    } catch {
      // ignore
    }
  }, [rooms]);

  useEffect(() => {
    try {
      localStorage.setItem(SHIFTS_KEY, JSON.stringify(shifts));
    } catch {
      // ignore
    }
  }, [shifts]);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_KEY, JSON.stringify(tasksState));
    } catch {
      // ignore
    }
  }, [tasksState]);

  const currentEmployee = useMemo(
    () => staffList.find((s) => String(s.id) === String(selectedId)) || staffList[0],
    [staffList, selectedId],
  );

  const todayKey = getTodayKey();
  const shiftKey = `${todayKey}_${currentEmployee?.id || '1'}`;
  const myShift = shifts[shiftKey] || { active: false, startMs: null, endMs: null };

  const allDishes = useMemo(
    () => [...customDishes, ...menuItems.filter((d) => !hiddenDishIds.includes(d.id))],
    [customDishes, hiddenDishIds],
  );

  const bookedRoomsCount = rooms.filter((r) => r.status === 'booked').length;
  const doneTasksCount = tasksState.list.filter((t) => t.done).length;

  const handleLogin = (e) => {
    e.preventDefault();
    if (verifyStaffPin(pin)) {
      unlockStaffSession(selectedId);
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError(ui.wrongPin);
    }
  };

  const handleLogout = () => {
    clearStaffSession();
    setUnlocked(false);
    setPin('');
  };

  const toggleShift = () => {
    setShifts((prev) => {
      const cur = prev[shiftKey];
      if (cur?.active) {
        return { ...prev, [shiftKey]: { ...cur, active: false, endMs: Date.now() } };
      }
      return { ...prev, [shiftKey]: { active: true, startMs: Date.now(), endMs: null } };
    });
  };

  const updateRoomBill = (roomId, patch) => {
    setRooms((prev) => prev.map((r) => (r.id === roomId ? { ...r, ...patch } : r)));
  };

  const handleCheckoutRoom = ({
    reservation: roomTarget,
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
      roomTarget.orderNumber || `NZ-${String(Math.floor(1000 + Math.random() * 9000))}`;

    if (!alreadyPaid) {
      recordOrder({
        orderNumber,
        customerName: `${roomTarget.room_name} (${currentEmployee?.name?.split(' ')[0] || 'Staff'})`,
        method,
        total,
        time: nowTime,
      });
      updateRoomBill(roomTarget.id, {
        paid: true,
        orderNumber,
        payMethod: method,
        paidAt: nowTime,
      });
    }

    setActiveReceipt({
      orderNumber,
      time: roomTarget.paidAt || nowTime,
      customerName: roomTarget.name || roomTarget.room_name,
      customerPhone: roomTarget.phone || '',
      tableOrAddress: roomTarget.room_name,
      paymentLabel,
      items,
      subtotal,
      serviceFee,
      deliveryFee: 0,
      total,
    });
  };

  const toggleConfirmRes = (id) => {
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

  const addTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setTasksState((prev) => ({
      ...prev,
      list: [...prev.list, { id: `t-${Date.now()}`, text: newTaskText.trim(), done: false }],
    }));
    setNewTaskText('');
  };

  const toggleTask = (id) => {
    setTasksState((prev) => ({
      ...prev,
      list: prev.list.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const deleteTask = (id) => {
    setTasksState((prev) => ({
      ...prev,
      list: prev.list.filter((t) => t.id !== id),
    }));
  };

  if (!unlocked) {
    return (
      <div className="auth-dark relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0b1f13] px-4 text-brand-cream">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-35" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-gold/20 blur-3xl" />

        <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/25 bg-[#0f3d21]/90 p-6 text-center shadow-2xl backdrop-blur-2xl sm:rounded-[2rem] sm:p-8">
          <div className="mx-auto mb-3 flex justify-center">
            <BrandIcon className="h-14 w-14" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-emerald-200">
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {ui.panelTitle}
          </span>
          <h1 className="mt-3 font-serif text-2xl font-bold text-white sm:text-3xl">{ui.gateTitle}</h1>
          <p className="mt-1.5 text-sm text-brand-cream/75">{ui.gateSub}</p>

          <form onSubmit={handleLogin} className="mt-6 space-y-3.5 text-left">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-brand-cream/85">{ui.selectLabel}</label>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="h-12 w-full rounded-xl border border-white/25 bg-[#0d351d] px-4 text-base text-white focus:border-brand-gold-light focus:outline-none"
              >
                {staffList.map((emp) => (
                  <option key={emp.id} value={String(emp.id)}>
                    {emp.name} — {ui.roles[emp.role] ?? emp.role}
                  </option>
                ))}
              </select>
            </div>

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
                className="h-12 w-full rounded-xl border border-white/25 bg-white/10 pl-4 pr-11 text-base text-white placeholder:text-brand-cream/50 focus:border-brand-gold-light focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-brand-cream/70 hover:bg-white/10 hover:text-white"
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {pinError && <p className="text-center text-xs font-medium text-red-300">{pinError}</p>}

            <button type="submit" className="btn-gold w-full py-3.5 text-sm">
              <Lock className="h-4 w-4" aria-hidden="true" />
              {ui.enterBtn}
            </button>
          </form>

          <a
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-cream/70 hover:text-brand-gold-light"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {ui.backSite}
          </a>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'shift', label: ui.tabs.shift, icon: Clock },
    { id: 'rooms', label: ui.tabs.rooms, icon: DoorOpen, badge: bookedRoomsCount, badgeColor: 'bg-red-500' },
    { id: 'reservations', label: ui.tabs.reservations, icon: CalendarDays, badge: reservations.length, badgeColor: 'bg-brand-gold' },
    { id: 'tasks', label: ui.tabs.tasks, icon: ClipboardList },
  ];

  const initials = (currentEmployee?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const liveClockStr = new Date(now).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const elapsedStr = myShift.active && myShift.startMs
    ? formatDuration(now - myShift.startMs)
    : myShift.startMs && myShift.endMs
      ? formatDuration(myShift.endMs - myShift.startMs)
      : '00:00:00';

  const visibleRooms =
    roomFilter === 'all' ? rooms : rooms.filter((r) => r.status === roomFilter);

  return (
    <div className="min-h-screen bg-[#0a1d12] text-brand-cream">
      {/* Top Staff Header */}
      <header className="sticky top-0 z-40 border-b border-white/15 bg-[#0f3d21]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:h-20 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BrandIcon className="h-8 w-8 shrink-0 sm:h-10 sm:w-10" />
            <div className="min-w-0">
              <h1 className="truncate font-serif text-lg font-bold leading-none text-white sm:text-xl">
                Nazirabegim
              </h1>
              <span className="mt-0.5 inline-block text-[9px] font-semibold uppercase tracking-[0.2em] text-emerald-300 sm:mt-1 sm:text-[10px]">
                {ui.panelTitle}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher variant="transparent" />
            <a
              href="/"
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 text-xs font-semibold text-brand-cream transition-colors hover:bg-white/20 sm:h-10 sm:w-auto sm:px-3.5"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.backSite}</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/15 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/30 sm:h-10 sm:w-auto sm:px-3.5"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{ui.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 pb-24 pt-5 sm:px-6 sm:py-8 md:pb-10">
        {/* Desktop/Tablet section tabs */}
        <div className="mb-7 hidden flex-wrap gap-2 md:flex">
          {tabs.map(({ id, label, icon: Icon, badge, badgeColor }) => {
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
                {badge > 0 && (
                  <span className={`inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[11px] font-bold text-white ${badgeColor}`}>
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: My Shift & Personal Wage */}
        {activeTab === 'shift' && (
          <div className="animate-fade-in space-y-5">
            {/* Employee Welcome Card */}
            <div className="relative overflow-hidden rounded-2xl border border-white/25 bg-[#0f3d21]/90 p-5 shadow-2xl backdrop-blur-xl sm:rounded-[2rem] sm:p-7">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-30" />
              <div className="relative z-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-gold font-serif text-xl font-bold text-white shadow-lg sm:h-16 sm:w-16 sm:text-2xl">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-emerald-300">{ui.welcome},</p>
                    <h2 className="truncate font-serif text-xl font-bold text-white sm:text-2xl">
                      {currentEmployee?.name}
                    </h2>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-brand-gold/40 bg-brand-gold/15 px-2.5 py-0.5 text-[11px] font-semibold text-brand-gold-light">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {ui.roles[currentEmployee?.role] ?? currentEmployee?.role}
                    </span>
                  </div>
                </div>

                {/* Live clock + shift status */}
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/30 px-4 py-3 sm:flex-col sm:items-end sm:gap-1">
                  <span className="font-mono text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                    {liveClockStr}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      myShift.active
                        ? 'bg-emerald-500/20 text-emerald-200'
                        : 'bg-white/10 text-brand-cream/70'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        myShift.active ? 'animate-pulse bg-emerald-400' : 'bg-stone-400'
                      }`}
                    />
                    {myShift.active ? ui.shiftActive : ui.shiftOff}
                  </span>
                </div>
              </div>

              {/* Shift Check-in / Check-out Bar */}
              <div className="relative z-10 mt-5 flex flex-col items-stretch justify-between gap-4 rounded-2xl border border-white/15 bg-black/25 p-4 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-2xl font-extrabold tabular-nums text-brand-gold-light sm:text-3xl">
                    {elapsedStr}
                  </p>
                  <p className="mt-0.5 text-xs text-brand-cream/70">
                    {myShift.startMs && (
                      <span>
                        {ui.startedAt}:{' '}
                        <strong className="text-white">
                          {new Date(myShift.startMs).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                        </strong>
                      </span>
                    )}
                    {myShift.endMs && (
                      <span className="ml-3">
                        {ui.endedAt}:{' '}
                        <strong className="text-white">
                          {new Date(myShift.endMs).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                        </strong>
                      </span>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={toggleShift}
                  className={`inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all active:scale-95 ${
                    myShift.active
                      ? 'border border-red-400/50 bg-red-500/25 text-red-100 hover:bg-red-500/40'
                      : 'btn-gold py-3 text-sm'
                  }`}
                >
                  {myShift.active ? (
                    <>
                      <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                      {ui.endShift}
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      {ui.startShift}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Personal Daily Wage + Quick Stats */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-brand-gold/35 bg-[#0f3d21]/85 p-5 shadow-lg sm:col-span-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-gold-light">
                      <Wallet className="h-4 w-4" aria-hidden="true" />
                      {ui.mySalary}
                    </span>
                    <p className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">
                      {formatPrice(currentEmployee?.dailySalary || 0)}{' '}
                      <span className="font-sans text-xs font-medium text-brand-cream/70">{ui.perDay}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-brand-cream/60">{ui.salaryHint}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
                      currentEmployee?.paidToday
                        ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                        : 'border border-amber-400/40 bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {currentEmployee?.paidToday ? ui.paid : ui.pending}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('rooms')}
                className="rounded-2xl border border-white/15 bg-[#0f3d21]/75 p-5 text-left transition-colors hover:border-brand-gold/50"
              >
                <DoorOpen className="h-5 w-5 text-red-300" aria-hidden="true" />
                <p className="mt-2 font-serif text-2xl font-bold text-white">
                  {bookedRoomsCount} / {rooms.length}
                </p>
                <p className="text-xs text-brand-cream/70">{ui.busyRooms}</p>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className="rounded-2xl border border-white/15 bg-[#0f3d21]/75 p-5 text-left transition-colors hover:border-brand-gold/50"
              >
                <ClipboardList className="h-5 w-5 text-emerald-300" aria-hidden="true" />
                <p className="mt-2 font-serif text-2xl font-bold text-white">
                  {doneTasksCount} / {tasksState.list.length}
                </p>
                <p className="text-xs text-brand-cream/70">{ui.tasksDone}</p>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: VIP Rooms & Waiter Ordering */}
        {activeTab === 'rooms' && (
          <div className="animate-fade-in rounded-2xl border border-white/25 bg-[#0f3d21]/85 p-4 shadow-2xl backdrop-blur-xl sm:rounded-[2rem] sm:p-7">
            <div className="mb-4 border-b border-white/15 pb-4">
              <h2 className="font-serif text-xl font-bold text-white sm:text-2xl">{ui.roomsTitle}</h2>
              <p className="mt-1 text-xs text-brand-cream/75">{ui.roomsSub}</p>
            </div>

            <div className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/15 bg-black/25 p-1 sm:inline-flex sm:rounded-full">
              {['all', 'booked', 'available'].map((id) => {
                const label =
                  id === 'all'
                    ? lang === 'ru' ? `Все (${rooms.length})` : lang === 'en' ? `All (${rooms.length})` : `Barchasi (${rooms.length})`
                    : id === 'booked'
                      ? lang === 'ru' ? `Заняты (${bookedRoomsCount})` : lang === 'en' ? `Busy (${bookedRoomsCount})` : `Band (${bookedRoomsCount})`
                      : lang === 'ru' ? `Свободны (${rooms.length - bookedRoomsCount})` : lang === 'en' ? `Free (${rooms.length - bookedRoomsCount})` : `Boʻsh (${rooms.length - bookedRoomsCount})`;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRoomFilter(id)}
                    className={`rounded-xl px-3 py-2 text-[11px] font-semibold transition-all sm:rounded-full sm:text-xs ${
                      roomFilter === id ? 'bg-brand-gold text-white shadow' : 'text-brand-cream/75 hover:bg-white/10'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleRooms.map((room) => {
                const isFree = room.status === 'available';
                const name = room.names[lang] ?? room.names.en;
                const billItems = room.billItems || [];
                const dishesCount = billItems.reduce((sum, i) => sum + i.qty, 0);
                return (
                  <li key={room.id} className="flex flex-col gap-3 rounded-2xl border border-white/20 bg-black/25 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-serif text-base font-bold text-white sm:text-lg">{name}</h3>
                        <p className="text-xs text-brand-gold-light">
                          {formatPrice(room.pricePerHour)} {roomsUi.perHour}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                          isFree
                            ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                            : 'border border-red-400/40 bg-red-500/20 text-red-200'
                        }`}
                      >
                        {isFree ? roomsUi.available : roomsUi.booked}
                      </span>
                    </div>

                    {!isFree && (
                      <>
                        {(room.bookedByName || room.bookedByPhone) && (
                          <div className="flex flex-wrap items-center justify-between gap-1 rounded-xl bg-black/30 px-3 py-2 text-xs">
                            {room.bookedByName && <span className="font-semibold text-white">👤 {room.bookedByName}</span>}
                            {room.bookedByPhone && (
                              <a href={`tel:${room.bookedByPhone.replace(/\s/g, '')}`} className="font-mono text-brand-gold-light">
                                📞 {room.bookedByPhone}
                              </a>
                            )}
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs text-brand-cream/80">
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5 text-emerald-300" />
                            {room.currentGuests || parseInt(String(room.capacity), 10) || 4} {roomsUi.guests}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-brand-gold-light">
                            <UtensilsCrossed className="h-3.5 w-3.5" />
                            {dishesCount} {lang === 'ru' ? 'блюд' : lang === 'en' ? 'dishes' : 'ta'}
                          </span>
                        </div>
                        <TableBillPanel
                          reservation={{
                            id: room.id,
                            name: room.bookedByName || name,
                            phone: room.bookedByPhone || '',
                            room_name: name,
                            billItems,
                            roomHours: room.roomHours || 0,
                            includeService: Boolean(room.includeService),
                            paid: Boolean(room.paid),
                            payMethod: room.payMethod || 'cash',
                            orderNumber: room.orderNumber || null,
                            paidAt: room.paidAt || null,
                          }}
                          allDishes={allDishes}
                          rooms={rooms}
                          onUpdateReservation={updateRoomBill}
                          onCheckoutTable={handleCheckoutRoom}
                        />
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* TAB 3: Incoming Reservations */}
        {activeTab === 'reservations' && (
          <div className="animate-fade-in rounded-2xl border border-white/25 bg-[#0f3d21]/85 p-4 shadow-2xl backdrop-blur-xl sm:rounded-[2rem] sm:p-7">
            <h2 className="mb-4 border-b border-white/15 pb-4 font-serif text-xl font-bold text-white sm:text-2xl">
              {ui.resTitle} ({reservations.length})
            </h2>
            {reservations.length === 0 ? (
              <p className="rounded-xl bg-black/20 p-6 text-center text-sm text-brand-cream/70">{ui.resEmpty}</p>
            ) : (
              <ul className="grid gap-3.5 sm:grid-cols-2">
                {reservations.map((res) => {
                  const confirmed = res.status === 'confirmed';
                  return (
                    <li key={res.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-white/20 bg-black/25 p-4">
                      <div className="space-y-1.5 text-xs">
                        <h3 className="font-serif text-lg font-bold text-white">{res.name}</h3>
                        {res.phone && (
                          <a href={`tel:${res.phone.replace(/\s/g, '')}`} className="inline-block font-mono text-sm font-semibold text-brand-gold-light">
                            {res.phone}
                          </a>
                        )}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span className="rounded-lg bg-white/10 px-2 py-1 font-mono text-white">📅 {res.date}</span>
                          <span className="rounded-lg bg-white/10 px-2 py-1 font-mono text-brand-gold-light">🕒 {res.time}</span>
                          <span className="rounded-lg bg-white/10 px-2 py-1 text-emerald-200">👥 {res.guests} {roomsUi.guests}</span>
                          {res.room_name && (
                            <span className="rounded-lg border border-brand-gold/40 bg-brand-gold/20 px-2 py-1 text-brand-gold-light">
                              🚪 {res.room_name}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleConfirmRes(res.id)}
                        className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold ${
                          confirmed
                            ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                            : 'btn-gold py-2.5 text-xs'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        {confirmed ? ui.confirmedBtn : ui.confirmBtn}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* TAB 4: Daily Shift Checklist */}
        {activeTab === 'tasks' && (
          <div className="animate-fade-in rounded-2xl border border-white/25 bg-[#0f3d21]/85 p-4 shadow-2xl backdrop-blur-xl sm:rounded-[2rem] sm:p-7">
            <h2 className="mb-4 border-b border-white/15 pb-4 font-serif text-xl font-bold text-white sm:text-2xl">
              {ui.tasksTitle} ({doneTasksCount}/{tasksState.list.length})
            </h2>

            <form onSubmit={addTask} className="mb-4 flex gap-2">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                placeholder={ui.addTaskPh}
                className="h-11 flex-1 rounded-xl border border-white/20 bg-white/10 px-4 text-base text-white placeholder:text-brand-cream/45 focus:border-brand-gold-light focus:outline-none sm:text-sm"
              />
              <button type="submit" className="btn-gold h-11 shrink-0 px-4 py-0 text-xs sm:px-5 sm:text-sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{ui.addBtn}</span>
              </button>
            </form>

            <ul className="space-y-2">
              {tasksState.list.map((task) => (
                <li
                  key={task.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors ${
                    task.done
                      ? 'border-emerald-400/30 bg-emerald-500/10'
                      : 'border-white/15 bg-black/25'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        task.done ? 'text-emerald-400' : 'text-brand-cream/40'
                      }`}
                      aria-hidden="true"
                    />
                    <span className={`text-sm ${task.done ? 'text-brand-cream/55 line-through' : 'text-white'}`}>
                      {task.text}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    aria-label="Delete task"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-red-300/75 hover:bg-red-500/20 hover:text-red-200"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      {/* Mobile bottom app bar for 1-thumb navigation */}
      <nav
        aria-label="Mobile staff navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#0c2b18]/95 px-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_28px_rgba(0,0,0,0.45)] backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {tabs.map(({ id, label, icon: Icon, badge, badgeColor }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-all active:scale-95 ${
                  active ? 'bg-brand-gold/25 text-brand-gold-light' : 'text-brand-cream/70 hover:text-white'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {badge > 0 && (
                    <span className={`absolute -right-2 -top-1.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white ${badgeColor}`}>
                      {badge}
                    </span>
                  )}
                </span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* QR Receipt Modal */}
      {activeReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setActiveReceipt(null)}
        >
          <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto pt-4" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActiveReceipt(null)}
              aria-label="Close receipt"
              className="absolute right-2 top-0 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <ReceiptCard receipt={activeReceipt} orderType="dine-in" onNewOrder={() => setActiveReceipt(null)} />
          </div>
        </div>
      )}
    </div>
  );
}

