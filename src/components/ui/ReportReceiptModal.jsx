import { useEffect, useState } from 'react';
import { Printer, Receipt, X } from 'lucide-react';
import { BrandIcon } from './Logo';
import useLockBodyScroll from '../../hooks/useLockBodyScroll';
import { useCart } from '../../context/CartContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatPrice } from '../../data/menuData';

const STAFF_KEY = 'nazirabegim_staff_v2';

const REPORT_UI = {
  uz: {
    stamp: 'KUNLIK Z-HISOBOT',
    address: 'Quvasoy, Azizov koʻchasi 190',
    date: 'Sana',
    time: 'Vaqt',
    shift: 'Smena №',
    revenueTitle: 'KASSA TUSHUMI',
    orders: 'Buyurtmalar soni',
    ordersUnit: 'ta',
    totalRev: 'Jami kunlik tushum',
    staffTitle: 'ISHCHILAR KUNLIK MAOSHI',
    staffPaid: 'Bugun toʻlandi',
    staffPending: 'Qolgan maosh',
    netProfit: 'SOF QOLDIQ (KASSADA)',
    qrHint: 'Kunlik hisobotni tekshirish uchun QR-kodni skanerlang',
    print: 'Chekni chop etish',
    close: 'Yopish',
    methods: { payme: 'Payme', click: 'Click', card: 'Uzcard / Humo', cash: 'Naqd pul' },
  },
  ru: {
    stamp: 'ДНЕВНОЙ Z-ОТЧЁТ',
    address: 'Кувасай, ул. Азизова 190',
    date: 'Дата',
    time: 'Время',
    shift: 'Смена №',
    revenueTitle: 'ВЫРУЧКА КАССЫ',
    orders: 'Всего заказов',
    ordersUnit: 'шт.',
    totalRev: 'Итого выручка',
    staffTitle: 'ДНЕВНАЯ ОПЛАТА СОТРУДНИКОВ',
    staffPaid: 'Выплачено сегодня',
    staffPending: 'Осталось выплатить',
    netProfit: 'ЧИСТЫЙ ОСТАТОК',
    qrHint: 'Отсканируйте QR-код для проверки дневного отчёта',
    print: 'Печать отчёта',
    close: 'Закрыть',
    methods: { payme: 'Payme', click: 'Click', card: 'Uzcard / Humo', cash: 'Наличные' },
  },
  en: {
    stamp: 'DAILY Z-REPORT',
    address: '190 Azizov St, Quvasoy',
    date: 'Date',
    time: 'Time',
    shift: 'Shift #',
    revenueTitle: 'KASSA REVENUE',
    orders: 'Total orders',
    ordersUnit: '',
    totalRev: 'Total Revenue',
    staffTitle: 'DAILY STAFF PAYOUTS',
    staffPaid: 'Paid to staff',
    staffPending: 'Pending wages',
    netProfit: 'NET BALANCE',
    qrHint: 'Scan QR code to verify the daily Z-Report',
    print: 'Print Report',
    close: 'Close',
    methods: { payme: 'Payme', click: 'Click', card: 'Uzcard / Humo', cash: 'Cash' },
  },
};

function TornEdge({ flip = false }) {
  return (
    <svg
      viewBox="0 0 360 12"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block h-3 w-full text-[#fffdf7] ${flip ? 'rotate-180' : ''}`}
    >
      <path
        fill="currentColor"
        d="M0,12 L0,6 L10,0 L20,6 L30,0 L40,6 L50,0 L60,6 L70,0 L80,6 L90,0 L100,6 L110,0 L120,6 L130,0 L140,6 L150,0 L160,6 L170,0 L180,6 L190,0 L200,6 L210,0 L220,6 L230,0 L240,6 L250,0 L260,6 L270,0 L280,6 L290,0 L300,6 L310,0 L320,6 L330,0 L340,6 L350,0 L360,6 L360,12 Z"
      />
    </svg>
  );
}

function readStaffSummary() {
  try {
    const raw = localStorage.getItem(STAFF_KEY);
    if (!raw) return { paid: 0, pending: 0, paidCount: 0, totalCount: 0 };
    const parsed = JSON.parse(raw);
    const list = parsed?.list || [];
    const paidList = list.filter((s) => s.paidToday);
    const paid = paidList.reduce((sum, s) => sum + (s.dailySalary || 0), 0);
    const total = list.reduce((sum, s) => sum + (s.dailySalary || 0), 0);
    return { paid, pending: total - paid, paidCount: paidList.length, totalCount: list.length };
  } catch {
    return { paid: 0, pending: 0, paidCount: 0, totalCount: 0 };
  }
}

export default function ReportReceiptModal({ isOpen, onClose }) {
  const { sales } = useCart();
  const { lang } = useLanguage();
  const ui = REPORT_UI[lang] ?? REPORT_UI.en;
  const [qrStep, setQrStep] = useState(0);

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const todayRevenue = sales.daily[sales.daily.length - 1] || 0;
  const staff = readStaffSummary();
  const netBalance = todayRevenue - staff.paid;

  const now = new Date();
  const dateStr = now.toLocaleDateString('ru-RU');
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const zCode = `Z-${sales.date?.replace(/-/g, '') || 'TODAY'}-01`;

  const qrData = [
    'NAZIRABEGIM Z-REPORT',
    `Date: ${dateStr} ${timeStr}`,
    `Orders: ${sales.todayOrders}`,
    `Revenue: ${formatPrice(todayRevenue)}`,
    `Staff Paid: ${formatPrice(staff.paid)}`,
    `Net: ${formatPrice(netBalance)}`,
    `Code: ${zCode}`,
  ].join(' | ');

  const qrUrls = [
    `https://quickchart.io/qr?size=220&margin=2&ecLevel=M&dark=111111&light=ffffff&text=${encodeURIComponent(
      qrData,
    )}`,
    `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=4&color=111111&bgcolor=ffffff&data=${encodeURIComponent(
      qrData,
    )}`,
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.stamp}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[80] flex animate-fade-in items-center justify-center overflow-y-auto bg-brand-brown/80 p-4 backdrop-blur-sm"
    >
      <div className="relative my-auto w-full max-w-sm animate-zoom-in text-brand-brown">
        <button
          type="button"
          onClick={onClose}
          aria-label={ui.close}
          className="absolute -right-2 -top-2 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-green text-brand-cream shadow-lg transition-colors hover:bg-brand-gold"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Thermal paper Z-Report receipt */}
        <div className="drop-shadow-[0_20px_40px_rgba(0,0,0,0.45)]">
          <TornEdge />

          <div className="bg-[#fffdf7] px-5 py-4">
            {/* Header */}
            <div className="flex flex-col items-center border-b border-dashed border-stone-300 pb-3.5 text-center">
              <BrandIcon className="mb-1.5 h-11 w-11" />
              <h3 className="font-serif text-xl font-bold tracking-widest text-brand-green">NAZIRABEGIM</h3>
              <p className="text-[11px] text-stone-500">{ui.address}</p>
              <p className="font-mono text-[11px] text-stone-500">STIR: 309 482 117 · KASSA #01</p>
              <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-brand-green/25 bg-brand-green/10 px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-brand-green">
                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                {ui.stamp}
              </span>
            </div>

            {/* Meta */}
            <dl className="space-y-1 border-b border-dashed border-stone-300 py-3 font-mono text-xs">
              <div className="flex justify-between">
                <dt className="text-stone-500">{ui.date}:</dt>
                <dd className="font-semibold">{dateStr}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">{ui.time}:</dt>
                <dd className="font-semibold">{timeStr}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-stone-500">{ui.shift}:</dt>
                <dd className="font-bold text-brand-green">{zCode}</dd>
              </div>
            </dl>

            {/* Revenue section */}
            <div className="border-b border-dashed border-stone-300 py-3 font-mono text-xs">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{ui.revenueTitle}</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-stone-600">
                  <span>{ui.orders}</span>
                  <span className="font-semibold">
                    {sales.todayOrders} {ui.ordersUnit}
                  </span>
                </div>
                {Object.entries(sales.byMethod).map(([key, val]) => (
                  <div key={key} className="flex justify-between text-stone-600">
                    <span>• {ui.methods[key] ?? key}</span>
                    <span>{formatPrice(val)}</span>
                  </div>
                ))}
                <div className="mt-2 flex justify-between border-t border-stone-200 pt-2 font-sans text-sm font-bold text-brand-green">
                  <span>{ui.totalRev}</span>
                  <span>{formatPrice(todayRevenue)}</span>
                </div>
              </div>
            </div>

            {/* Staff daily payroll section */}
            <div className="border-b border-dashed border-stone-300 py-3 font-mono text-xs">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-stone-400">{ui.staffTitle}</p>
              <div className="space-y-1.5">
                <div className="flex justify-between text-stone-600">
                  <span>
                    {ui.staffPaid} ({staff.paidCount}/{staff.totalCount})
                  </span>
                  <span className="font-semibold text-red-600">− {formatPrice(staff.paid)}</span>
                </div>
                <div className="flex justify-between text-stone-500">
                  <span>{ui.staffPending}</span>
                  <span>{formatPrice(staff.pending)}</span>
                </div>
              </div>

              <div className="mt-3 flex items-baseline justify-between border-t border-stone-200 pt-2.5 font-sans text-base font-bold">
                <span className="text-brand-green">{ui.netProfit}</span>
                <span className={`font-serif text-lg ${netBalance >= 0 ? 'text-brand-gold' : 'text-red-600'}`}>
                  {formatPrice(netBalance)}
                </span>
              </div>
            </div>

            {/* Scannable QR Code */}
            <div className="flex flex-col items-center pt-4 text-center">
              <div className="rounded-xl border border-stone-300 bg-white p-2 shadow-sm">
                {qrStep < qrUrls.length ? (
                  <img
                    src={qrUrls[qrStep]}
                    alt={`Z-Report QR ${zCode}`}
                    onError={() => setQrStep((s) => s + 1)}
                    className="h-36 w-36 [image-rendering:pixelated]"
                  />
                ) : (
                  <div className="flex h-36 w-36 items-center justify-center font-mono text-xs text-stone-400">
                    {zCode}
                  </div>
                )}
              </div>
              <p className="mt-2 max-w-[230px] text-[11px] leading-snug text-stone-500">{ui.qrHint}</p>
              <p className="mt-1 font-mono text-[10px] tracking-widest text-stone-400">KKM: LG42008914 · {zCode}</p>
            </div>
          </div>

          <TornEdge flip />
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-gold flex-1 py-3 text-xs"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            {ui.print}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex flex-1 items-center justify-center rounded-full border border-white/30 bg-white/15 py-3 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
          >
            {ui.close}
          </button>
        </div>
      </div>
    </div>
  );
}

