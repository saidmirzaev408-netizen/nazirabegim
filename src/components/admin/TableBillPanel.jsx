import { useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Receipt,
  Search,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { formatPrice } from '../../data/menuData';
import { DISH_TRANSLATIONS } from '../../data/contentTranslations';
import { useLanguage } from '../../context/LanguageContext';

const BILL_UI = {
  uz: {
    btnOpen: 'Hisob-kitob',
    dishesCount: 'ta taom',
    paidBadge: 'Toʻlandi ✓',
    searchPh: 'Taom qidirish (Osh, Shashlik, Choy...)',
    orderedTitle: 'Stolga qoʻshilgan taomlar',
    emptyBill: 'Hali taom qoʻshilmagan. Pastdan taom tanlang.',
    roomHoursLabel: 'Xona soati',
    hourUnit: 'soat',
    serviceToggle: '+10% xizmat haqi',
    totalDishes: 'Jami taomlar',
    dishesSum: 'Taomlar summasi',
    roomSum: 'Xona haqi',
    serviceSum: 'Xizmat (10%)',
    grandTotal: 'JAMI HISOB',
    payAndReceipt: 'Toʻlash va Chek chiqarish',
    reprintReceipt: 'Chekni koʻrish',
    clear: 'Tozalash',
    methods: {
      cash: 'Naqd',
      payme: 'Payme',
      click: 'Click',
      card: 'Karta',
    },
  },
  ru: {
    btnOpen: 'Счёт стола',
    dishesCount: 'блюд',
    paidBadge: 'Оплачено ✓',
    searchPh: 'Поиск блюда (Плов, Шашлык, Чай...)',
    orderedTitle: 'Заказанные блюда на стол',
    emptyBill: 'Блюда ещё не добавлены. Выберите из меню ниже.',
    roomHoursLabel: 'Часы комнаты',
    hourUnit: 'ч.',
    serviceToggle: '+10% обслуживание',
    totalDishes: 'Всего блюд',
    dishesSum: 'Сумма блюд',
    roomSum: 'Аренда комнаты',
    serviceSum: 'Обслуживание (10%)',
    grandTotal: 'ИТОГО ПО СЧЁТУ',
    payAndReceipt: 'Оплатить и выдать чек',
    reprintReceipt: 'Открыть чек',
    clear: 'Очистить',
    methods: {
      cash: 'Наличные',
      payme: 'Payme',
      click: 'Click',
      card: 'Карта',
    },
  },
  en: {
    btnOpen: 'Table Bill',
    dishesCount: 'dishes',
    paidBadge: 'Paid ✓',
    searchPh: 'Search dish (Plov, Shashlik, Tea...)',
    orderedTitle: 'Ordered Dishes',
    emptyBill: 'No dishes added yet. Pick from the menu below.',
    roomHoursLabel: 'Room hours',
    hourUnit: 'hr',
    serviceToggle: '+10% service fee',
    totalDishes: 'Total dishes',
    dishesSum: 'Dishes subtotal',
    roomSum: 'Room fee',
    serviceSum: 'Service (10%)',
    grandTotal: 'TOTAL BILL',
    payAndReceipt: 'Pay & Print Receipt',
    reprintReceipt: 'View Receipt',
    clear: 'Clear',
    methods: {
      cash: 'Cash',
      payme: 'Payme',
      click: 'Click',
      card: 'Card',
    },
  },
};

function getDishName(dish, lang) {
  return dish.names?.[lang] || DISH_TRANSLATIONS[dish.id]?.[lang]?.name || dish.name;
}

export default function TableBillPanel({
  reservation,
  allDishes,
  rooms,
  onUpdateReservation,
  onCheckoutTable,
}) {
  const { lang } = useLanguage();
  const ui = BILL_UI[lang] ?? BILL_UI.en;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [payMethod, setPayMethod] = useState(reservation.payMethod || 'cash');

  const billItems = reservation.billItems || [];
  const roomHours = reservation.roomHours || 0;
  const includeService = Boolean(reservation.includeService);

  // Match booked room to get hourly rate (if any)
  const matchedRoom = useMemo(() => {
    if (!reservation.room_name) return null;
    const target = reservation.room_name.toLowerCase();
    return (
      rooms.find((r) =>
        Object.values(r.names || {}).some((n) => n && n.toLowerCase() === target),
      ) || null
    );
  }, [reservation.room_name, rooms]);

  const totalDishQty = useMemo(
    () => billItems.reduce((sum, item) => sum + item.qty, 0),
    [billItems],
  );

  const dishesSubtotal = useMemo(
    () => billItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [billItems],
  );

  const roomFee = matchedRoom ? matchedRoom.pricePerHour * roomHours : 0;
  const baseSubtotal = dishesSubtotal + roomFee;
  const serviceFee = includeService ? Math.round(baseSubtotal * 0.1) : 0;
  const grandTotal = baseSubtotal + serviceFee;

  const filteredDishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allDishes;
    return allDishes.filter((d) => {
      const localName = getDishName(d, lang).toLowerCase();
      return (
        localName.includes(q) ||
        (d.name && d.name.toLowerCase().includes(q)) ||
        (d.category && d.category.toLowerCase().includes(q))
      );
    });
  }, [allDishes, query, lang]);

  const addDish = (dish) => {
    const dishName = getDishName(dish, lang);
    const existing = billItems.find((i) => i.id === dish.id);
    const nextItems = existing
      ? billItems.map((i) => (i.id === dish.id ? { ...i, qty: i.qty + 1 } : i))
      : [...billItems, { id: dish.id, name: dishName, price: dish.price, qty: 1 }];
    onUpdateReservation(reservation.id, { billItems: nextItems, paid: false });
  };

  const changeQty = (dishId, delta) => {
    const nextItems = billItems
      .map((i) => (i.id === dishId ? { ...i, qty: i.qty + delta } : i))
      .filter((i) => i.qty > 0);
    onUpdateReservation(reservation.id, { billItems: nextItems, paid: false });
  };

  const changeRoomHours = (delta) => {
    const nextHours = Math.max(0, roomHours + delta);
    onUpdateReservation(reservation.id, { roomHours: nextHours, paid: false });
  };

  const toggleService = () => {
    onUpdateReservation(reservation.id, { includeService: !includeService, paid: false });
  };

  const clearBill = () => {
    onUpdateReservation(reservation.id, {
      billItems: [],
      roomHours: 0,
      includeService: false,
      paid: false,
    });
  };

  const handleCheckout = () => {
    if (grandTotal <= 0) return;

    const receiptItems = [...billItems];
    if (matchedRoom && roomHours > 0) {
      receiptItems.push({
        id: `room-fee-${matchedRoom.id}`,
        name: `${reservation.room_name} (${roomHours} ${ui.hourUnit})`,
        price: matchedRoom.pricePerHour,
        qty: roomHours,
      });
    }

    onCheckoutTable({
      reservation,
      items: receiptItems,
      subtotal: baseSubtotal,
      serviceFee,
      total: grandTotal,
      method: payMethod,
      paymentLabel: ui.methods[payMethod] || payMethod,
      alreadyPaid: Boolean(reservation.paid),
    });
  };

  return (
    <div className="rounded-xl border border-white/15 bg-white/5">
      {/* Compact Header Bar */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-white/5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-gold-light">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            {ui.btnOpen}
          </span>
          {totalDishQty > 0 && (
            <span className="rounded-full bg-brand-gold/20 px-2 py-0.5 text-[11px] font-semibold text-brand-cream">
              🍽 {totalDishQty} {ui.dishesCount}
            </span>
          )}
          {grandTotal > 0 && (
            <span className="font-mono text-xs font-bold text-emerald-300">
              {formatPrice(grandTotal)}
            </span>
          )}
          {reservation.paid && (
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
              {ui.paidBadge}
            </span>
          )}
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-brand-cream/70" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-brand-cream/70" aria-hidden="true" />
        )}
      </button>

      {/* Expandable Table Bill Calculator */}
      {open && (
        <div className="space-y-3 border-t border-white/10 p-3.5 text-xs">
          {/* Ordered dishes list */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold text-brand-cream/85">{ui.orderedTitle}</span>
              {(billItems.length > 0 || roomHours > 0) && (
                <button
                  type="button"
                  onClick={clearBill}
                  className="inline-flex items-center gap-1 text-[11px] text-red-300 hover:text-red-200"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  {ui.clear}
                </button>
              )}
            </div>

            {billItems.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/15 bg-black/20 px-3 py-2.5 text-center text-[11px] text-brand-cream/60">
                {ui.emptyBill}
              </p>
            ) : (
              <ul className="space-y-1.5">
                {billItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-black/30 px-2.5 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-white">{item.name}</p>
                      <p className="text-[11px] text-brand-cream/60">
                        {formatPrice(item.price)} × {item.qty} ={' '}
                        <span className="font-semibold text-brand-gold-light">
                          {formatPrice(item.price * item.qty)}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 sm:gap-1">
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, -1)}
                        aria-label="Decrease quantity"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-red-500/30 sm:h-7 sm:w-7"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs font-bold text-white">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, 1)}
                        aria-label="Increase quantity"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-gold/80 text-white hover:bg-brand-gold sm:h-7 sm:w-7"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Search & quick-add menu dishes */}
          <div className="space-y-2 rounded-xl border border-white/10 bg-black/25 p-2.5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-cream/50"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={ui.searchPh}
                className="h-10 w-full rounded-lg border border-white/15 bg-white/10 pl-8 pr-3 text-base text-white placeholder:text-brand-cream/45 focus:border-brand-gold-light focus:outline-none sm:h-9 sm:text-xs"
              />
            </div>

            <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
              {filteredDishes.map((dish) => {
                const inBill = billItems.find((i) => i.id === dish.id);
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => addDish(dish)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-white/10"
                  >
                    <span className="flex min-w-0 items-center gap-1.5 truncate text-brand-cream">
                      <UtensilsCrossed className="h-3 w-3 shrink-0 text-brand-gold-light" aria-hidden="true" />
                      <span className="truncate">{getDishName(dish, lang)}</span>
                      {inBill && (
                        <span className="shrink-0 rounded-full bg-brand-gold px-1.5 py-0.2 text-[10px] font-bold text-white">
                          ×{inBill.qty}
                        </span>
                      )}
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold text-brand-gold-light">
                      {formatPrice(dish.price)}
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-brand-gold/25 text-brand-gold-light">
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional VIP room hours + 10% service */}
          <div className="flex flex-col items-stretch justify-between gap-2.5 rounded-lg bg-black/20 px-3 py-2.5 sm:flex-row sm:items-center sm:py-2">
            {matchedRoom ? (
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-brand-cream/80">
                  🚪 {ui.roomHoursLabel} ({formatPrice(matchedRoom.pricePerHour)}):
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => changeRoomHours(-1)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded bg-white/10 text-white hover:bg-white/20"
                  >
                    <Minus className="h-3 w-3" aria-hidden="true" />
                  </button>
                  <span className="min-w-[2.5rem] text-center font-mono font-bold text-white">
                    {roomHours} {ui.hourUnit}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeRoomHours(1)}
                    className="inline-flex h-6 w-6 items-center justify-center rounded bg-brand-gold/80 text-white hover:bg-brand-gold"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={toggleService}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                includeService
                  ? 'border border-brand-gold bg-brand-gold/25 text-brand-gold-light'
                  : 'border border-white/15 bg-white/5 text-brand-cream/70 hover:bg-white/10'
              }`}
            >
              {includeService ? '✓ ' : ''}
              {ui.serviceToggle}
            </button>
          </div>

          {/* Live Totals Breakdown */}
          <div className="space-y-1 rounded-xl border border-brand-gold/30 bg-black/35 p-3">
            <div className="flex justify-between text-brand-cream/75">
              <span>{ui.totalDishes}:</span>
              <span className="font-mono font-bold text-white">
                {totalDishQty} {ui.dishesCount}
              </span>
            </div>
            <div className="flex justify-between text-brand-cream/75">
              <span>{ui.dishesSum}:</span>
              <span className="font-mono text-white">{formatPrice(dishesSubtotal)}</span>
            </div>
            {roomFee > 0 && (
              <div className="flex justify-between text-brand-cream/75">
                <span>
                  {ui.roomSum} ({roomHours} {ui.hourUnit}):
                </span>
                <span className="font-mono text-white">{formatPrice(roomFee)}</span>
              </div>
            )}
            {serviceFee > 0 && (
              <div className="flex justify-between text-brand-cream/75">
                <span>{ui.serviceSum}:</span>
                <span className="font-mono text-white">{formatPrice(serviceFee)}</span>
              </div>
            )}
            <div className="mt-1.5 flex items-center justify-between border-t border-white/15 pt-2">
              <span className="font-bold tracking-wide text-brand-gold-light">{ui.grandTotal}:</span>
              <span className="font-mono text-base font-extrabold text-brand-gold-light">
                {formatPrice(grandTotal)}
              </span>
            </div>
          </div>

          {/* Payment method + Pay & Receipt button */}
          {grandTotal > 0 && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-1.5">
                {Object.entries(ui.methods).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setPayMethod(key);
                      onUpdateReservation(reservation.id, { payMethod: key });
                    }}
                    className={`rounded-lg py-1.5 text-[11px] font-semibold transition-all ${
                      payMethod === key
                        ? 'bg-brand-gold text-white shadow'
                        : 'border border-white/15 bg-white/5 text-brand-cream/75 hover:bg-white/15'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold transition-all ${
                  reservation.paid
                    ? 'border border-emerald-400/40 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                    : 'btn-gold py-2.5 text-xs'
                }`}
              >
                {reservation.paid ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {ui.reprintReceipt}
                  </>
                ) : (
                  <>
                    <Receipt className="h-4 w-4" aria-hidden="true" />
                    {ui.payAndReceipt}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

