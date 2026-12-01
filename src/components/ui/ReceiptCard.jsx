import { useState } from 'react';
import { CheckCircle2, Printer, RotateCcw } from 'lucide-react';
import { BrandIcon } from './Logo';
import { formatPrice } from '../../data/menuData';
import { useLanguage } from '../../context/LanguageContext';

const RECEIPT_UI = {
  uz: {
    paidStamp: 'TOʻLANDI',
    address: 'Toshkent, Amir Temur koʻchasi 12',
    receiptNo: 'Chek №',
    dateTime: 'Sana / Vaqt',
    customer: 'Mijoz',
    tableOrAddr: 'Stol / Manzil',
    payment: 'Toʻlov usuli',
    dish: 'Taom',
    qty: 'Soni',
    sum: 'Summa',
    subtotal: 'Taomlar summasi',
    service: 'Xizmat haqi (10%)',
    delivery: 'Yetkazib berish',
    vat: 'QQS (12% ichida)',
    total: 'JAMI TOʻLOV',
    qrHint: 'Elektron chekni tekshirish uchun QR-kodni skanerlang',
    thanks: 'Tashrifingiz uchun rahmat! Yoqimli ishtaha!',
    print: 'Chop etish',
    newOrder: 'Yangi buyurtma',
  },
  ru: {
    paidStamp: 'ОПЛАЧЕНО',
    address: 'Ташкент, пр. Амира Темура 12',
    receiptNo: 'Чек №',
    dateTime: 'Дата / Время',
    customer: 'Гость',
    tableOrAddr: 'Стол / Адрес',
    payment: 'Способ оплаты',
    dish: 'Блюдо',
    qty: 'Кол-во',
    sum: 'Сумма',
    subtotal: 'Сумма блюд',
    service: 'Обслуживание (10%)',
    delivery: 'Доставка',
    vat: 'В т.ч. НДС (12%)',
    total: 'ИТОГО К ОПЛАТЕ',
    qrHint: 'Отсканируйте QR-код для проверки электронного чека',
    thanks: 'Спасибо за визит! Приятного аппетита!',
    print: 'Печать чека',
    newOrder: 'Новый заказ',
  },
  en: {
    paidStamp: 'PAID',
    address: '12 Amir Temur Ave, Tashkent',
    receiptNo: 'Receipt #',
    dateTime: 'Date / Time',
    customer: 'Guest',
    tableOrAddr: 'Table / Address',
    payment: 'Payment',
    dish: 'Item',
    qty: 'Qty',
    sum: 'Amount',
    subtotal: 'Subtotal',
    service: 'Service (10%)',
    delivery: 'Delivery',
    vat: 'Incl. VAT (12%)',
    total: 'TOTAL PAID',
    qrHint: 'Scan QR code to verify your digital receipt',
    thanks: 'Thank you for dining with us!',
    print: 'Print Receipt',
    newOrder: 'New Order',
  },
};

/* Zigzag torn-paper edge SVG */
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

/* Crisp fallback QR SVG in case offline */
function FallbackQR() {
  return (
    <svg viewBox="0 0 29 29" className="h-32 w-32 text-brand-green" aria-hidden="true">
      <rect width="29" height="29" fill="#fffdf7" />
      <g fill="currentColor">
        {/* Top-left finder */}
        <path d="M1,1 h7 v7 h-7 z M2,2 v5 h5 v-5 z M3,3 h3 v3 h-3 z" />
        {/* Top-right finder */}
        <path d="M21,1 h7 v7 h-7 z M22,2 v5 h5 v-5 z M23,3 h3 v3 h-3 z" />
        {/* Bottom-left finder */}
        <path d="M1,21 h7 v7 h-7 z M2,22 v5 h5 v-5 z M3,23 h3 v3 h-3 z" />
        {/* Data modules */}
        <rect x="10" y="2" width="2" height="2" />
        <rect x="14" y="1" width="3" height="2" />
        <rect x="18" y="3" width="2" height="3" />
        <rect x="10" y="6" width="3" height="2" />
        <rect x="15" y="6" width="2" height="4" />
        <rect x="2" y="10" width="3" height="2" />
        <rect x="7" y="10" width="2" height="3" />
        <rect x="11" y="10" width="3" height="3" />
        <rect x="16" y="11" width="4" height="2" />
        <rect x="22" y="10" width="3" height="2" />
        <rect x="26" y="11" width="2" height="3" />
        <rect x="1" y="14" width="2" height="3" />
        <rect x="5" y="14" width="4" height="2" />
        <rect x="11" y="15" width="2" height="3" />
        <rect x="15" y="15" width="3" height="3" />
        <rect x="20" y="14" width="3" height="2" />
        <rect x="24" y="15" width="3" height="3" />
        <rect x="3" y="18" width="3" height="2" />
        <rect x="9" y="19" width="3" height="2" />
        <rect x="14" y="20" width="2" height="3" />
        <rect x="18" y="19" width="4" height="2" />
        <rect x="24" y="20" width="3" height="2" />
        <rect x="10" y="23" width="2" height="4" />
        <rect x="14" y="25" width="4" height="2" />
        <rect x="20" y="23" width="3" height="4" />
        <rect x="25" y="24" width="3" height="3" />
      </g>
    </svg>
  );
}

/**
 * Authentic fiscal restaurant receipt with torn-paper edges and a real scannable QR code.
 */
export default function ReceiptCard({ receipt, orderType, onNewOrder }) {
  const { lang } = useLanguage();
  const ui = RECEIPT_UI[lang] ?? RECEIPT_UI.en;
  const [qrFailed, setQrFailed] = useState(false);

  const todayStr = new Date().toLocaleDateString('ru-RU');
  const vatAmount = Math.round((receipt.total * 12) / 112);
  const fiscalCode = `UZ${receipt.orderNumber.replace(/\D/g, '')}9042`;

  const qrPayload = [
    'NAZIRABEGIM RESTAURANT',
    `Chek: #${receipt.orderNumber}`,
    `Sana: ${todayStr} ${receipt.time}`,
    `Jami: ${formatPrice(receipt.total)}`,
    `To'lov: ${receipt.paymentLabel}`,
    `FM: ${fiscalCode}`,
  ].join(' | ');

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&color=14532d&bgcolor=fffdf7&data=${encodeURIComponent(
    qrPayload,
  )}`;

  return (
    <div role="status" className="mx-auto w-full max-w-sm animate-zoom-in text-left text-brand-brown">
      {/* Receipt paper with torn top & bottom edges */}
      <div className="drop-shadow-[0_14px_28px_rgba(20,83,45,0.22)]">
        <TornEdge />

        <div className="relative bg-[#fffdf7] px-5 py-4">
          {/* Top brand header */}
          <div className="flex flex-col items-center border-b border-dashed border-stone-300 pb-4 text-center">
            <BrandIcon className="mb-2 h-11 w-11" />
            <h3 className="font-serif text-xl font-bold tracking-widest text-brand-green">NAZIRABEGIM</h3>
            <p className="mt-0.5 text-[11px] text-stone-500">{ui.address}</p>
            <p className="font-mono text-[11px] text-stone-500">+998 71 200 00 00 · STIR: 309 482 117</p>

            {/* Paid stamp */}
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-50 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.paidStamp}
            </span>
          </div>

          {/* Receipt meta info */}
          <dl className="space-y-1.5 border-b border-dashed border-stone-300 py-3 font-mono text-xs">
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.receiptNo}:</dt>
              <dd className="font-bold text-brand-brown">#{receipt.orderNumber}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.dateTime}:</dt>
              <dd className="text-brand-brown">
                {todayStr} · {receipt.time}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.customer}:</dt>
              <dd className="truncate text-right text-brand-brown">{receipt.customerName}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">Tel:</dt>
              <dd className="text-brand-brown">{receipt.customerPhone}</dd>
            </div>
            {receipt.addressNote && (
              <div className="flex justify-between gap-2">
                <dt className="text-stone-500">{ui.tableOrAddr}:</dt>
                <dd className="truncate text-right font-semibold text-brand-brown">{receipt.addressNote}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <dt className="text-stone-500">{ui.payment}:</dt>
              <dd className="font-semibold text-brand-green">{receipt.paymentLabel}</dd>
            </div>
          </dl>

          {/* Items table */}
          <div className="border-b border-dashed border-stone-300 py-3">
            <div className="mb-2 flex justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-stone-400">
              <span>{ui.dish}</span>
              <span>{ui.sum}</span>
            </div>
            <ul className="space-y-2 font-mono text-xs">
              {receipt.items.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-sans text-[13px] font-semibold leading-tight text-brand-brown">
                      {item.displayName}
                    </p>
                    <p className="text-[11px] text-stone-400">
                      {item.qty} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-brand-brown">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Totals */}
          <div className="space-y-1.5 border-b border-dashed border-stone-300 py-3 font-mono text-xs">
            <div className="flex justify-between text-stone-500">
              <span>{ui.subtotal}</span>
              <span>{formatPrice(receipt.subtotal)}</span>
            </div>
            {receipt.extraFee > 0 && (
              <div className="flex justify-between text-stone-500">
                <span>{orderType === 'dineIn' ? ui.service : ui.delivery}</span>
                <span>{formatPrice(receipt.extraFee)}</span>
              </div>
            )}
            <div className="flex justify-between text-[11px] text-stone-400">
              <span>{ui.vat}</span>
              <span>{formatPrice(vatAmount)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between border-t border-stone-200 pt-2.5 font-sans text-base font-bold">
              <span className="text-brand-green">{ui.total}</span>
              <span className="font-serif text-xl text-brand-gold">{formatPrice(receipt.total)}</span>
            </div>
          </div>

          {/* Scannable QR code block */}
          <div className="flex flex-col items-center pt-4 text-center">
            <div className="rounded-2xl border-2 border-dashed border-brand-green/25 bg-white p-2.5 shadow-sm">
              {qrFailed ? (
                <FallbackQR />
              ) : (
                <img
                  src={qrUrl}
                  alt={`QR code for receipt #${receipt.orderNumber}`}
                  onError={() => setQrFailed(true)}
                  className="h-32 w-32 rounded-lg"
                />
              )}
            </div>
            <p className="mt-2.5 max-w-[240px] text-[11px] leading-snug text-stone-500">{ui.qrHint}</p>
            <p className="mt-1 font-mono text-[10px] tracking-widest text-stone-400">FM: {fiscalCode}</p>
            <p className="mt-3 font-serif text-xs italic text-brand-green">{ui.thanks}</p>
          </div>
        </div>

        <TornEdge flip />
      </div>

      {/* Action buttons */}
      <div className="mt-5 flex gap-2.5">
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

