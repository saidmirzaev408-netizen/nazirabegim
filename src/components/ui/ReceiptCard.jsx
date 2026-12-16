import { useState } from 'react';
import { CheckCircle2, Printer, RotateCcw } from 'lucide-react';
import { BrandIcon } from './Logo';
import { formatPrice } from '../../data/menuData';
import { useLanguage } from '../../context/LanguageContext';

const RECEIPT_UI = {
  uz: {
    company: '«NAZIRABEGIM» MCHJ',
    fiscalTitle: 'FISKAL CHEK · SOTUV',
    paidStamp: 'TOʻLANDI',
    address: 'Quvasoy sh., Azizov koʻchasi 190',
    receiptNo: 'Chek №',
    dateTime: 'Sana / Vaqt',
    cashier: 'Kassir',
    cashierVal: 'Admin · KKM-01',
    customer: 'Mijoz',
    tableOrAddr: 'Stol / Xona',
    payment: 'Toʻlov usuli',
    dish: 'Nomi / Soni',
    sum: 'Summa',
    subtotal: 'Taomlar summasi',
    service: 'Xizmat haqi (10%)',
    delivery: 'Yetkazib berish',
    vat: 'QQS (12% ichida)',
    total: 'JAMI TOʻLOV',
    fiscalSign: 'Fiskal belgi',
    ofd: 'OFD: soliq.uz (Soliq servis)',
    qrHint: 'Soliq keshbeki va elektron chekni tekshirish uchun QR-kodni skanerlang',
    thanks: 'Tashrifingiz uchun rahmat! Yoqimli ishtaha!',
    print: 'Chop etish',
    newOrder: 'Yopish',
  },
  ru: {
    company: 'ООО «NAZIRABEGIM»',
    fiscalTitle: 'ФИСКАЛЬНЫЙ ЧЕК · ПРОДАЖА',
    paidStamp: 'ОПЛАЧЕНО',
    address: 'г. Кувасай, ул. Азизова 190',
    receiptNo: 'Чек №',
    dateTime: 'Дата / Время',
    cashier: 'Кассир',
    cashierVal: 'Admin · ККМ-01',
    customer: 'Гость',
    tableOrAddr: 'Стол / Комната',
    payment: 'Способ оплаты',
    dish: 'Наименование',
    sum: 'Сумма',
    subtotal: 'Сумма блюд',
    service: 'Обслуживание (10%)',
    delivery: 'Доставка',
    vat: 'В т.ч. НДС (12%)',
    total: 'ИТОГО К ОПЛАТЕ',
    fiscalSign: 'Фискальный признак',
    ofd: 'ОФД: soliq.uz (Soliq servis)',
    qrHint: 'Отсканируйте QR-код в приложении Soliq для проверки чека',
    thanks: 'Спасибо за визит! Приятного аппетита!',
    print: 'Печать чека',
    newOrder: 'Закрыть',
  },
  en: {
    company: 'NAZIRABEGIM LLC',
    fiscalTitle: 'FISCAL RECEIPT · SALE',
    paidStamp: 'PAID',
    address: '190 Azizov St, Quvasoy',
    receiptNo: 'Receipt #',
    dateTime: 'Date / Time',
    cashier: 'Cashier',
    cashierVal: 'Admin · POS-01',
    customer: 'Guest',
    tableOrAddr: 'Table / Room',
    payment: 'Payment',
    dish: 'Item / Qty',
    sum: 'Amount',
    subtotal: 'Subtotal',
    service: 'Service (10%)',
    delivery: 'Delivery',
    vat: 'Incl. VAT (12%)',
    total: 'TOTAL PAID',
    fiscalSign: 'Fiscal Sign',
    ofd: 'OFD: soliq.uz',
    qrHint: 'Scan QR code to verify your fiscal receipt',
    thanks: 'Thank you for dining with us!',
    print: 'Print Receipt',
    newOrder: 'Close',
  },
};

/* Zigzag torn-paper edge SVG */
function TornEdge({ flip = false }) {
  return (
    <svg
      viewBox="0 0 360 12"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`block h-3 w-full text-[#fcfbf7] ${flip ? 'rotate-180' : ''}`}
    >
      <path
        fill="currentColor"
        d="M0,12 L0,6 L10,0 L20,6 L30,0 L40,6 L50,0 L60,6 L70,0 L80,6 L90,0 L100,6 L110,0 L120,6 L130,0 L140,6 L150,0 L160,6 L170,0 L180,6 L190,0 L200,6 L210,0 L220,6 L230,0 L240,6 L250,0 L260,6 L270,0 L280,6 L290,0 L300,6 L310,0 L320,6 L330,0 L340,6 L350,0 L360,6 L360,12 Z"
      />
    </svg>
  );
}

/* High-density realistic 33x33 fallback QR matrix (used only if all QR image CDNs fail) */
function DenseFallbackQR({ seed = 'NZ1001' }) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const size = 33;
  const cells = [];
  const inFinder = (x, y) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8);
  const inAlign = (x, y) => x >= 24 && x <= 28 && y >= 24 && y <= 28;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (inFinder(x, y) || inAlign(x, y)) continue;
      if (x === 6 || y === 6) {
        if ((x + y) % 2 === 0) cells.push([x, y]);
        continue;
      }
      hash = (Math.imul(hash, 1664525) + 1013904223 + x * 31 + y * 17) >>> 0;
      if ((hash & 1) === 1) cells.push([x, y]);
    }
  }

  return (
    <svg viewBox="0 0 33 33" className="h-36 w-36 text-[#111111]" shapeRendering="crispEdges" aria-hidden="true">
      <rect width="33" height="33" fill="#ffffff" />
      <g fill="currentColor">
        {/* 3 Finder patterns */}
        <path d="M0,0 h7 v7 h-7 z M1,1 v5 h5 v-5 z M2,2 h3 v3 h-3 z" />
        <path d="M26,0 h7 v7 h-7 z M27,1 v5 h5 v-5 z M28,2 h3 v3 h-3 z" />
        <path d="M0,26 h7 v7 h-7 z M1,27 v5 h5 v-5 z M2,28 h3 v3 h-3 z" />
        {/* Alignment pattern */}
        <path d="M24,24 h5 v5 h-5 z M25,25 v3 h3 v-3 z M26,26 h1 v1 h-1 z" />
        {cells.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />
        ))}
      </g>
    </svg>
  );
}

/* Realistic thermal receipt 1D barcode */
function ThermalBarcode({ code }) {
  const bars = [];
  let x = 2;
  for (let i = 0; i < code.length * 4; i++) {
    const ch = code.charCodeAt(i % code.length);
    const w = ((ch + i * 7) % 3) + 1;
    const gap = ((ch + i * 3) % 2) + 1;
    bars.push({ x, w });
    x += w + gap;
    if (x > 210) break;
  }
  return (
    <svg viewBox="0 0 214 28" className="mx-auto mt-3 h-7 w-48 text-[#18181b]" aria-hidden="true">
      {bars.map((b, idx) => (
        <rect key={idx} x={b.x} y="0" width={b.w} height="28" fill="currentColor" />
      ))}
    </svg>
  );
}

/**
 * Authentic Uzbek Soliq/OFD-style thermal fiscal receipt with torn-paper edges,
 * crisp real scannable QR code (with dual CDN fallback), and barcode.
 */
export default function ReceiptCard({ receipt, orderType, onNewOrder }) {
  const { lang } = useLanguage();
  const ui = RECEIPT_UI[lang] ?? RECEIPT_UI.en;
  const [qrStep, setQrStep] = useState(0); // 0 = quickchart, 1 = qrserver, 2 = dense SVG

  const todayStr = new Date().toLocaleDateString('ru-RU');
  const vatAmount = Math.round((receipt.total * 12) / 112);
  const cleanNum = String(receipt.orderNumber || '1001').replace(/\D/g, '') || '1001';
  const fiscalModule = `LG42008914`;
  const fiscalSign = `2609${cleanNum.padStart(4, '0')}8471`;
  const extraFee = receipt.extraFee ?? receipt.serviceFee ?? 0;
  const tableInfo = receipt.addressNote || receipt.tableOrAddress || '';

  const qrPayload = [
    'NAZIRABEGIM RESTAURANT (QUVASOY)',
    `STIR: 309482117`,
    `Chek: #${receipt.orderNumber}`,
    `Sana: ${todayStr} ${receipt.time}`,
    `Jami: ${formatPrice(receipt.total)}`,
    `To'lov: ${receipt.paymentLabel}`,
    `FM: ${fiscalModule}`,
    `FB: ${fiscalSign}`,
  ].join('\n');

  const qrUrls = [
    `https://quickchart.io/qr?size=220&margin=2&ecLevel=M&dark=111111&light=ffffff&text=${encodeURIComponent(
      qrPayload,
    )}`,
    `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=4&color=111111&bgcolor=ffffff&data=${encodeURIComponent(
      qrPayload,
    )}`,
  ];

  return (
    <div role="status" className="mx-auto w-full max-w-sm animate-zoom-in text-left text-[#18181b]">
      {/* Thermal paper with torn top & bottom edges */}
      <div className="drop-shadow-[0_18px_34px_rgba(0,0,0,0.35)]">
        <TornEdge />

        <div className="relative bg-[#fcfbf7] px-5 py-4 font-mono text-[#18181b]">
          {/* Top brand & legal header */}
          <div className="flex flex-col items-center border-b border-dashed border-stone-400/80 pb-3.5 text-center">
            <BrandIcon className="mb-1.5 h-10 w-10" />
            <h3 className="font-serif text-xl font-bold tracking-[0.2em] text-[#111111]">NAZIRABEGIM</h3>
            <p className="mt-0.5 text-[11px] font-bold tracking-wider text-stone-700">{ui.company}</p>
            <p className="mt-0.5 text-[10px] text-stone-500">{ui.address}</p>
            <p className="text-[10px] text-stone-500">TEL: +998 90 291 10 00 · STIR: 309 482 117</p>

            <p className="mt-2.5 w-full border-y border-dashed border-stone-300 py-1 text-[10px] font-bold tracking-[0.18em] text-stone-800">
              {ui.fiscalTitle}
            </p>

            {/* Paid stamp */}
            <span className="mt-2.5 inline-flex items-center gap-1 rounded border border-emerald-700/40 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold tracking-widest text-emerald-800">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              {ui.paidStamp}
            </span>
          </div>

          {/* Receipt meta info */}
          <dl className="space-y-1 border-b border-dashed border-stone-400/80 py-2.5 text-[11px]">
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.receiptNo}:</dt>
              <dd className="font-bold text-[#111111]">#{receipt.orderNumber}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.dateTime}:</dt>
              <dd className="tabular-nums text-[#111111]">
                {todayStr} {receipt.time}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.cashier}:</dt>
              <dd className="text-[#111111]">{ui.cashierVal}</dd>
            </div>
            {receipt.customerName && (
              <div className="flex justify-between gap-2">
                <dt className="text-stone-500">{ui.customer}:</dt>
                <dd className="truncate text-right font-semibold text-[#111111]">{receipt.customerName}</dd>
              </div>
            )}
            {receipt.customerPhone && (
              <div className="flex justify-between gap-2">
                <dt className="text-stone-500">Tel:</dt>
                <dd className="text-[#111111]">{receipt.customerPhone}</dd>
              </div>
            )}
            {tableInfo && (
              <div className="flex justify-between gap-2">
                <dt className="text-stone-500">{ui.tableOrAddr}:</dt>
                <dd className="truncate text-right font-semibold text-[#111111]">{tableInfo}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.payment}:</dt>
              <dd className="font-bold text-brand-green">{receipt.paymentLabel}</dd>
            </div>
          </dl>

          {/* Items table */}
          <div className="border-b border-dashed border-stone-400/80 py-2.5">
            <div className="mb-1.5 flex justify-between text-[10px] font-bold uppercase tracking-wider text-stone-500">
              <span>{ui.dish}</span>
              <span>{ui.sum}</span>
            </div>
            <ul className="space-y-2 text-[11px]">
              {receipt.items.map((item, idx) => (
                <li key={item.id || idx} className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-sans text-[12px] font-semibold leading-snug text-[#111111]">
                      {idx + 1}. {item.displayName || item.name}
                    </p>
                    <p className="text-[10px] tabular-nums text-stone-500">
                      {item.qty} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="shrink-0 font-bold tabular-nums text-[#111111]">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Totals */}
          <div className="space-y-1 border-b border-dashed border-stone-400/80 py-2.5 text-[11px]">
            <div className="flex justify-between text-stone-600">
              <span>{ui.subtotal}</span>
              <span className="tabular-nums">{formatPrice(receipt.subtotal)}</span>
            </div>
            {extraFee > 0 && (
              <div className="flex justify-between text-stone-600">
                <span>{orderType === 'delivery' ? ui.delivery : ui.service}</span>
                <span className="tabular-nums">{formatPrice(extraFee)}</span>
              </div>
            )}
            <div className="flex justify-between text-[10px] text-stone-500">
              <span>{ui.vat}</span>
              <span className="tabular-nums">{formatPrice(vatAmount)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t-2 border-dashed border-stone-400 pt-2 text-sm font-extrabold text-[#111111]">
              <span>{ui.total}:</span>
              <span className="text-lg tabular-nums">{formatPrice(receipt.total)}</span>
            </div>
          </div>

          {/* Real Fiscal QR code + OFD metadata + barcode */}
          <div className="flex flex-col items-center pt-3.5 text-center">
            <div className="rounded-xl border border-stone-300 bg-white p-2 shadow-sm">
              {qrStep < qrUrls.length ? (
                <img
                  src={qrUrls[qrStep]}
                  alt={`QR code for receipt #${receipt.orderNumber}`}
                  onError={() => setQrStep((s) => s + 1)}
                  className="h-36 w-36 [image-rendering:pixelated]"
                />
              ) : (
                <DenseFallbackQR seed={`${receipt.orderNumber}-${receipt.total}`} />
              )}
            </div>

            <p className="mt-2 max-w-[250px] font-sans text-[10px] leading-snug text-stone-500">
              {ui.qrHint}
            </p>

            <div className="mt-2 w-full space-y-0.5 border-t border-dashed border-stone-300 pt-2 text-[10px] text-stone-500">
              <div className="flex justify-between">
                <span>KKM / FM:</span>
                <span className="font-semibold text-stone-700">{fiscalModule}</span>
              </div>
              <div className="flex justify-between">
                <span>{ui.fiscalSign}:</span>
                <span className="font-semibold text-stone-700">{fiscalSign}</span>
              </div>
              <p className="pt-1 text-center text-[9px] font-semibold tracking-wider text-stone-400">
                {ui.ofd}
              </p>
            </div>

            <ThermalBarcode code={`${fiscalSign}${cleanNum}`} />
            <p className="mt-1 text-[9px] tracking-[0.25em] text-stone-400">{fiscalSign}</p>
            <p className="mt-2.5 font-serif text-xs italic text-brand-green">{ui.thanks}</p>
          </div>
        </div>

        <TornEdge flip />
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex gap-2.5">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-brand-green/25 bg-white px-4 py-3 text-xs font-semibold text-brand-green transition-colors hover:bg-brand-cream"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          {ui.print}
        </button>
        <button type="button" onClick={onNewOrder} className="btn-green flex-1 py-3 text-xs">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {ui.newOrder}
        </button>
      </div>
    </div>
  );
}
