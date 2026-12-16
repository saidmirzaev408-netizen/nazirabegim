import { useEffect, useState } from 'react';
import {
  Banknote,
  CalendarDays,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../data/menuData';

const STAFF_KEY = 'nazirabegim_staff_v2';

function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const INITIAL_STAFF = [
  { id: 1, name: 'Rustam Karimov', role: 'chef', dailySalary: 300000, paidToday: false },
  { id: 2, name: 'Jasur Alimov', role: 'grill', dailySalary: 220000, paidToday: false },
  { id: 3, name: 'Madina Toshmatova', role: 'cashier', dailySalary: 160000, paidToday: false },
  { id: 4, name: 'Sardorbek Usmonov', role: 'waiter', dailySalary: 140000, paidToday: false },
  { id: 5, name: 'Nilufar Rahimova', role: 'waiter', dailySalary: 140000, paidToday: false },
  { id: 6, name: 'Olimjon Nazarov', role: 'baker', dailySalary: 190000, paidToday: false },
];

const UI = {
  uz: {
    title: 'Ishchilar va Kunlik Maosh',
    subtitle: 'Har kuni ishchilarga kunlik toʻlov berish va nazorat qilish',
    dailyReset: 'Har kuni 00:00 da yangilanadi',
    totalPayroll: 'Bugungi kunlik fond',
    paidSum: 'Bugun toʻlangan',
    pendingSum: 'Qolgan toʻlov',
    staffCount: 'nafar ishchi',
    perDay: '/ kun',
    perMonthApprox: 'oyiga ~',
    paid: 'Berildi',
    pending: 'Kutilmoqda',
    payBtn: 'Kunlik maosh berish',
    paidBtn: 'Bugun berildi ✓',
    addTitle: 'Yangi ishchi qoʻshish',
    namePh: 'Ismi va familiyasi',
    salaryPh: 'Kunlik maosh (so\'m / kun)',
    addBtn: 'Qoʻshish',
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
    title: 'Сотрудники и Дневная Оплата',
    subtitle: 'Ежедневная выдача зарплаты сотрудникам и контроль выплат',
    dailyReset: 'Обновляется каждый день в 00:00',
    totalPayroll: 'Дневной фонд сегодня',
    paidSum: 'Выплачено сегодня',
    pendingSum: 'Осталось выплатить',
    staffCount: 'сотрудников',
    perDay: '/ день',
    perMonthApprox: 'в месяц ~',
    paid: 'Выдано',
    pending: 'Ожидает',
    payBtn: 'Выдать за день',
    paidBtn: 'Выдано сегодня ✓',
    addTitle: 'Добавить сотрудника',
    namePh: 'Имя и фамилия',
    salaryPh: 'Оплата за день (so\'m)',
    addBtn: 'Добавить',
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
    title: 'Staff & Daily Payroll',
    subtitle: 'Manage daily wage payouts for your restaurant team',
    dailyReset: 'Resets every day at 00:00',
    totalPayroll: "Today's Daily Payroll",
    paidSum: 'Paid Today',
    pendingSum: 'Remaining',
    staffCount: 'staff members',
    perDay: '/ day',
    perMonthApprox: 'monthly ~',
    paid: 'Paid',
    pending: 'Pending',
    payBtn: 'Pay Daily Wage',
    paidBtn: 'Paid Today ✓',
    addTitle: 'Add Employee',
    namePh: 'Full name',
    salaryPh: 'Daily wage (so\'m / day)',
    addBtn: 'Add',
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

function readStaffState() {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(STAFF_KEY);
    if (!raw) return { date: today, list: INITIAL_STAFF };
    const parsed = JSON.parse(raw);
    if (!parsed?.list) return { date: today, list: INITIAL_STAFF };
    // New day → reset everyone's daily payout status to false
    if (parsed.date !== today) {
      return {
        date: today,
        list: parsed.list.map((emp) => ({ ...emp, paidToday: false })),
      };
    }
    return parsed;
  } catch {
    return { date: today, list: INITIAL_STAFF };
  }
}

export default function StaffPayroll() {
  const { lang } = useLanguage();
  const ui = UI[lang] ?? UI.en;

  const [state, setState] = useState(readStaffState);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('waiter');
  const [newSalary, setNewSalary] = useState('');

  // Auto-reset at midnight if page stays open
  useEffect(() => {
    const timer = setInterval(() => {
      const today = getTodayKey();
      setState((prev) =>
        prev.date === today
          ? prev
          : { date: today, list: prev.list.map((emp) => ({ ...emp, paidToday: false })) },
      );
    }, 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STAFF_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const staff = state.list;
  const totalDaily = staff.reduce((sum, s) => sum + s.dailySalary, 0);
  const paidTotal = staff.filter((s) => s.paidToday).reduce((sum, s) => sum + s.dailySalary, 0);
  const pendingTotal = totalDaily - paidTotal;
  const paidPct = totalDaily > 0 ? Math.round((paidTotal / totalDaily) * 100) : 0;

  const togglePaid = (id) => {
    setState((prev) => ({
      ...prev,
      list: prev.list.map((s) => (s.id === id ? { ...s, paidToday: !s.paidToday } : s)),
    }));
  };

  const removeEmployee = (id) => {
    setState((prev) => ({
      ...prev,
      list: prev.list.filter((s) => s.id !== id),
    }));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const dailyNum = Number(String(newSalary).replace(/\D/g, ''));
    if (!newName.trim() || !dailyNum) return;
    setState((prev) => ({
      ...prev,
      list: [
        ...prev.list,
        { id: Date.now(), name: newName.trim(), role: newRole, dailySalary: dailyNum, paidToday: false },
      ],
    }));
    setNewName('');
    setNewSalary('');
    setShowAdd(false);
  };

  return (
    <div className="relative mt-10 overflow-hidden rounded-2xl border border-white/30 bg-[#0f3d21]/90 bg-gradient-to-br from-[#14532d]/90 via-[#0e3c20]/85 to-[#092815]/95 p-4 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_24px_48px_-12px_rgba(10,41,22,0.5)] backdrop-blur-2xl backdrop-saturate-150 sm:rounded-[2rem] sm:p-8">
      {/* Mirror sheen & ambient glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-40" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-20 h-72 w-72 rounded-full bg-brand-gold/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 sm:mb-7 sm:gap-4 sm:pb-5">
          <div>
            <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-brand-cream sm:gap-2.5 sm:text-3xl">
              <Users className="h-5 w-5 text-brand-gold-light sm:h-6 sm:w-6" aria-hidden="true" />
              {ui.title}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-brand-cream/75 sm:text-sm">
              <span>
                {ui.subtitle} · <strong className="text-brand-gold-light">{staff.length}</strong> {ui.staffCount}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-emerald-200">
                <CalendarDays className="h-3 w-3" aria-hidden="true" />
                {ui.dailyReset}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="btn-gold w-full px-5 py-2.5 text-xs sm:w-auto sm:text-sm"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            {ui.addTitle}
          </button>
        </div>

        {/* Add employee form */}
        {showAdd && (
          <form
            onSubmit={handleAdd}
            className="mb-6 grid animate-fade-in gap-3 rounded-2xl border border-white/25 bg-black/25 p-3.5 backdrop-blur-md sm:mb-7 sm:grid-cols-4 sm:p-4"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={ui.namePh}
              required
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-base text-white placeholder:text-brand-cream/55 focus:border-brand-gold-light focus:outline-none sm:text-sm"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="rounded-xl border border-white/20 bg-[#0d351d] px-3.5 py-2.5 text-base text-white focus:border-brand-gold-light focus:outline-none sm:text-sm"
            >
              {Object.entries(ui.roles).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="10000"
              step="10000"
              value={newSalary}
              onChange={(e) => setNewSalary(e.target.value)}
              placeholder={ui.salaryPh}
              required
              className="rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-base text-white placeholder:text-brand-cream/55 focus:border-brand-gold-light focus:outline-none sm:text-sm"
            />
            <button type="submit" className="btn-gold py-2.5 text-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              {ui.addBtn}
            </button>
          </form>
        )}

        {/* 3 KPI Summary cards */}
        <div className="mb-5 grid gap-3 sm:mb-6 sm:grid-cols-3 sm:gap-4">
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-gold-light">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              {ui.totalPayroll}
            </span>
            <p className="mt-2 font-serif text-2xl font-bold text-white">{formatPrice(totalDaily)}</p>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/15 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-200">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {ui.paidSum} ({paidPct}%)
            </span>
            <p className="mt-2 font-serif text-2xl font-bold text-white">{formatPrice(paidTotal)}</p>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/15 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-200">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {ui.pendingSum}
            </span>
            <p className="mt-2 font-serif text-2xl font-bold text-white">{formatPrice(pendingTotal)}</p>
          </div>
        </div>

        {/* Daily payout progress bar */}
        <div className="mb-7 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            style={{ width: `${paidPct}%` }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-brand-gold-light transition-all duration-500"
          />
        </div>

        {/* Staff cards grid */}
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {staff.map((emp) => {
            const initials = emp.name
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase();

            return (
              <li
                key={emp.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-white/20 bg-black/20 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md transition-all hover:border-white/35 hover:bg-black/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand-gold/40 bg-brand-gold/20 font-serif text-base font-bold text-brand-gold-light">
                      {initials}
                    </span>
                    <div>
                      <h4 className="font-serif text-lg font-bold leading-snug text-white">{emp.name}</h4>
                      <span className="text-xs font-medium text-brand-cream/75">
                        {ui.roles[emp.role] ?? emp.role}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeEmployee(emp.id)}
                    aria-label={`Remove ${emp.name}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-brand-cream/45 transition-colors hover:bg-red-500/20 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Daily wage + monthly estimate & status */}
                <div className="flex items-center justify-between gap-2 border-y border-white/10 py-3">
                  <div>
                    <div>
                      <span className="font-serif text-lg font-bold text-brand-gold-light">
                        {formatPrice(emp.dailySalary)}
                      </span>
                      <span className="ml-1 text-xs text-brand-cream/70">{ui.perDay}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-brand-cream/55">
                      {ui.perMonthApprox} {formatPrice(emp.dailySalary * 30)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      emp.paidToday
                        ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200'
                        : 'border border-amber-400/40 bg-amber-500/20 text-amber-200'
                    }`}
                  >
                    {emp.paidToday ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3" aria-hidden="true" />
                    )}
                    {emp.paidToday ? ui.paid : ui.pending}
                  </span>
                </div>

                {/* Pay daily wage toggle button */}
                <button
                  type="button"
                  onClick={() => togglePaid(emp.id)}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition-all ${
                    emp.paidToday
                      ? 'border border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      : 'btn-gold py-2.5 text-xs'
                  }`}
                >
                  <Banknote className="h-4 w-4" aria-hidden="true" />
                  {emp.paidToday ? ui.paidBtn : ui.payBtn}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
