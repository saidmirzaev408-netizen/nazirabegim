import { useState } from 'react';
import { BarChart3, CreditCard, QrCode, Receipt, TrendingUp, Wallet } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice } from '../data/menuData';
import ReportReceiptModal from './ui/ReportReceiptModal';

const DASH_UI = {
  uz: {
    title: 'Kunlik Kassa Hisoboti',
    subtitle: 'Har bir toʻlov real vaqtda hisoblanadi va diagrammada aks etadi',
    todayRevenue: 'Bugungi tushum',
    todayOrders: 'Bugungi buyurtmalar',
    avgCheck: 'Oʻrtacha chek',
    weeklyTitle: '7 kunlik daromad diagrammasi',
    today: 'Bugun',
    days: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Bugun'],
    methodsTitle: 'Toʻlov turlari boʻyicha',
    recentTitle: 'Soʻnggi toʻlovlar',
    noRecent: 'Bugun hali toʻlov qilinmagan',
    dailyReset: 'Har kuni 00:00 da 0 dan boshlanadi',
    receiptBtn: 'Hisobot cheki (QR)',
    ordersSuffix: 'ta',
    methods: { payme: 'Payme', click: 'Click', card: 'Uzcard / Humo', cash: 'Naqd pul' },
  },
  ru: {
    title: 'Дневной отчёт кассы',
    subtitle: 'Каждая оплата обновляет статистику и диаграмму в реальном времени',
    todayRevenue: 'Выручка за сегодня',
    todayOrders: 'Заказов сегодня',
    avgCheck: 'Средний чек',
    weeklyTitle: 'Диаграмма выручки за 7 дней',
    today: 'Сегодня',
    days: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Сегодня'],
    methodsTitle: 'По способам оплаты',
    recentTitle: 'Последние оплаты',
    noRecent: 'Сегодня оплат пока нет',
    dailyReset: 'Сбрасывается на 0 каждый день в 00:00',
    receiptBtn: 'Чек отчёта (QR)',
    ordersSuffix: 'шт.',
    methods: { payme: 'Payme', click: 'Click', card: 'Uzcard / Humo', cash: 'Наличные' },
  },
  en: {
    title: 'Daily Kassa Revenue',
    subtitle: 'Every payment updates the revenue total and charts in real time',
    todayRevenue: "Today's Revenue",
    todayOrders: "Today's Orders",
    avgCheck: 'Average Check',
    weeklyTitle: '7-Day Revenue Chart',
    today: 'Today',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'],
    methodsTitle: 'By Payment Method',
    recentTitle: 'Recent Payments',
    noRecent: 'No payments recorded today yet',
    dailyReset: 'Resets to 0 every day at 00:00',
    receiptBtn: 'Report Receipt (QR)',
    ordersSuffix: 'orders',
    methods: { payme: 'Payme', click: 'Click', card: 'Uzcard / Humo', cash: 'Cash' },
  },
};

const METHOD_COLORS = {
  payme: { stroke: '#3dbaa9', dot: 'bg-[#3dbaa9]', bar: 'bg-[#3dbaa9]' },
  click: { stroke: '#f59e0b', dot: 'bg-[#f59e0b]', bar: 'bg-[#f59e0b]' },
  card: { stroke: '#60a5fa', dot: 'bg-[#60a5fa]', bar: 'bg-[#60a5fa]' },
  cash: { stroke: '#34d399', dot: 'bg-[#34d399]', bar: 'bg-[#34d399]' },
};

/**
 * Live Daily Revenue & Charts panel in dark-emerald mirror-glass (zerkalniy) style.
 */
export default function SalesDashboard() {
  const { sales } = useCart();
  const { lang } = useLanguage();
  const ui = DASH_UI[lang] ?? DASH_UI.en;
  const [hoveredIdx, setHoveredIdx] = useState(6);
  const [reportOpen, setReportOpen] = useState(false);

  const todayRevenue = sales.daily[sales.daily.length - 1] || 0;
  const avgCheck = sales.todayOrders > 0 ? Math.round(todayRevenue / sales.todayOrders) : 0;
  const maxDay = Math.max(...sales.daily, 1);

  const methodEntries = Object.entries(sales.byMethod);
  const methodSum = methodEntries.reduce((sum, [, val]) => sum + val, 0);
  const methodTotal = methodSum || 1;

  // Build SVG donut segments
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;
  const donutSegments = methodEntries.map(([key, val]) => {
    const pct = methodSum > 0 ? val / methodTotal : 0;
    const dash = pct * circumference;
    const offset = -cumulative * circumference;
    cumulative += pct;
    return { key, val, pct: Math.round(pct * 100), dash, offset };
  });

  return (
    <div className="relative mt-10 overflow-hidden rounded-2xl border border-white/30 bg-[#0f3d21]/90 bg-gradient-to-br from-[#14532d]/90 via-[#0e3c20]/85 to-[#092815]/95 p-4 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_24px_48px_-12px_rgba(10,41,22,0.5)] backdrop-blur-2xl backdrop-saturate-150 sm:rounded-[2rem] sm:p-8">
      {/* Mirror sheen & ambient glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-40" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-brand-gold/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-0 h-72 w-72 rounded-full bg-emerald-400/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4 sm:mb-7 sm:gap-4 sm:pb-5">
          <div>
            <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-brand-cream sm:gap-2.5 sm:text-3xl">
              <BarChart3 className="h-5 w-5 text-brand-gold-light sm:h-6 sm:w-6" aria-hidden="true" />
              {ui.title}
            </h3>
            <p className="mt-1 text-xs text-brand-cream/75 sm:text-sm">{ui.subtitle}</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 text-[11px] font-semibold text-emerald-200 sm:px-3.5 sm:text-xs">
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              {ui.dailyReset}
            </span>
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="btn-gold w-full px-4 py-2 text-xs sm:w-auto"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              {ui.receiptBtn}
            </button>
          </div>
        </div>

        {/* Top 3 KPI glass cards */}
        <div className="mb-6 grid gap-3 sm:mb-8 sm:grid-cols-3 sm:gap-4">
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md sm:p-5">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-brand-gold-light sm:text-xs">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              {ui.todayRevenue}
            </span>
            <p className="mt-1.5 font-serif text-xl font-bold text-white sm:mt-2 sm:text-3xl">
              {formatPrice(todayRevenue)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md sm:p-5">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-300 sm:text-xs">
              <Receipt className="h-4 w-4" aria-hidden="true" />
              {ui.todayOrders}
            </span>
            <p className="mt-1.5 font-serif text-xl font-bold text-white sm:mt-2 sm:text-3xl">
              {sales.todayOrders} <span className="font-sans text-xs font-medium text-brand-cream/70 sm:text-sm">{ui.ordersSuffix}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md sm:p-5">
            <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-sky-300 sm:text-xs">
              <CreditCard className="h-4 w-4" aria-hidden="true" />
              {ui.avgCheck}
            </span>
            <p className="mt-1.5 font-serif text-xl font-bold text-white sm:mt-2 sm:text-3xl">
              {formatPrice(avgCheck)}
            </p>
          </div>
        </div>

        {/* Charts grid: 7-day Bar Chart + Payment Method Donut */}
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
          {/* 7-Day Bar Chart */}
          <div className="rounded-2xl border border-white/20 bg-black/20 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md sm:p-5 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-gold-light sm:text-sm">
                {ui.weeklyTitle}
              </h4>
              <span className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-[11px] font-bold text-brand-cream sm:px-3 sm:text-xs">
                {ui.days[hoveredIdx]}: {formatPrice(sales.daily[hoveredIdx] || 0)}
              </span>
            </div>

            <div className="mt-4 flex h-44 items-end justify-between gap-1.5 sm:mt-6 sm:h-52 sm:gap-3">
              {sales.daily.map((amount, idx) => {
                const heightPct = amount > 0 ? Math.max(Math.round((amount / maxDay) * 100), 10) : 4;
                const isToday = idx === sales.daily.length - 1;
                const isActive = hoveredIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                    className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
                  >
                    <span
                      className={`text-[10px] font-semibold transition-opacity ${isActive ? 'text-brand-gold-light opacity-100' : 'text-brand-cream/60 opacity-0 group-hover:opacity-100'
                        }`}
                    >
                      {amount >= 1000000
                        ? `${(amount / 1000000).toFixed(1)}M`
                        : amount >= 1000
                          ? `${Math.round(amount / 1000)}k`
                          : '0'}
                    </span>
                    <div className="relative flex h-40 w-full items-end rounded-xl bg-white/5 p-1">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-lg transition-all duration-500 ${isToday
                            ? 'bg-gradient-to-t from-brand-gold via-brand-gold-light to-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.5)]'
                            : isActive
                              ? 'bg-gradient-to-t from-emerald-500 to-teal-300'
                              : 'bg-gradient-to-t from-emerald-600/80 to-emerald-400/75 group-hover:from-emerald-500 group-hover:to-teal-300'
                          }`}
                      />
                    </div>
                    <span
                      className={`text-xs font-semibold ${isToday ? 'text-brand-gold-light' : isActive ? 'text-white' : 'text-brand-cream/70'
                        }`}
                    >
                      {ui.days[idx]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Breakdown Donut + Recent Orders */}
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-white/20 bg-black/20 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md lg:col-span-5">
            <div>
              <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-brand-gold-light">
                {ui.methodsTitle}
              </h4>

              <div className="flex flex-col items-center gap-5 sm:flex-row">
                {/* SVG Donut Chart */}
                <div className="relative h-28 w-28 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="12" />
                    {donutSegments.map((seg) => (
                      <circle
                        key={seg.key}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="none"
                        stroke={METHOD_COLORS[seg.key]?.stroke ?? '#f59e0b'}
                        strokeWidth="12"
                        strokeDasharray={`${seg.dash} ${circumference}`}
                        strokeDashoffset={seg.offset}
                        strokeLinecap="butt"
                        className="transition-all duration-500"
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-serif text-base font-bold text-white">{methodSum > 0 ? '100%' : '0%'}</span>
                  </div>
                </div>

                {/* Legend */}
                <ul className="w-full flex-1 space-y-2 text-xs">
                  {donutSegments.map((seg) => (
                    <li key={seg.key} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-brand-cream/90">
                        <span className={`h-2.5 w-2.5 rounded-full ${METHOD_COLORS[seg.key]?.dot ?? 'bg-brand-gold'}`} />
                        {ui.methods[seg.key] ?? seg.key}
                      </span>
                      <span className="font-mono font-semibold text-white">{seg.pct}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Recent paid receipts */}
            <div className="border-t border-white/15 pt-4">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-brand-cream/70">
                {ui.recentTitle}
              </p>
              {sales.recent.length > 0 ? (
                <ul className="space-y-1.5 text-xs">
                  {sales.recent.slice(0, 3).map((ord) => (
                    <li
                      key={`${ord.id}-${ord.time}`}
                      className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-3 py-2"
                    >
                      <span className="truncate text-brand-cream/90">
                        <strong className="font-mono text-brand-gold-light">#{ord.id}</strong> · {ord.customer}
                      </span>
                      <span className="shrink-0 font-mono font-semibold text-white">{formatPrice(ord.total)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl bg-white/5 px-3 py-2.5 text-xs text-brand-cream/60">{ui.noRecent}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ReportReceiptModal isOpen={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}

