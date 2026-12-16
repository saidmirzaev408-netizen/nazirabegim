import { useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Minus,
  Plus,
  Receipt,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import SectionHeading from './ui/SectionHeading';
import Reveal from './ui/Reveal';
import SmartImage from './ui/SmartImage';
import ReceiptCard from './ui/ReceiptCard';
import PlasticCardBox, { getBossCard } from './ui/PlasticCardBox';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { formatPrice, menuItems } from '../data/menuData';
import { DISH_TRANSLATIONS } from '../data/contentTranslations';

const QUICK_DISHES = menuItems.filter((d) => [5, 1, 6, 7, 8, 17].includes(d.id));
const DELIVERY_FEE = 20000;

const UI = {
  uz: {
    eyebrow: 'Onlayn Kassa',
    title: 'Kassa va Toʻlov',
    subtitle: 'Taomlarni tanlang, hisob-kitobni koʻring va qulay usulda toʻlov qiling.',
    cartTitle: 'Tanlangan taomlar',
    quickAdd: 'Tezkor qoʻshish (ommabop taomlar)',
    emptyHint: 'Hozircha savat boʻsh. Pastdagi taomlardan birini bosing yoki Menyudan tanlang:',
    clear: 'Savatni tozalash',
    orderType: 'Buyurtma turi',
    dineIn: 'Zalda',
    delivery: 'Yetkazib berish',
    pickup: 'Olib ketish',
    paymentTitle: 'Toʻlov usuli',
    payme: 'Payme',
    click: 'Click',
    card: 'Uzcard / Humo',
    cash: 'Naqd pul',
    subtotal: 'Taomlar summasi',
    service: 'Xizmat haqi (10%)',
    deliveryFee: 'Yetkazib berish',
    free: 'Bepul',
    total: 'Jami toʻlov',
    namePh: 'Ismingiz (masalan, Dilnoza)',
    phonePh: 'Telefon (+998 90 123 45 67)',
    notePh: 'Stol raqami yoki manzil (ixtiyoriy)',
    payBtn: 'Toʻlovni tasdiqlash',
    processing: 'Toʻlov bajarilmoqda…',
    errEmpty: 'Avval kamida bitta taom qoʻshing.',
    errFields: 'Iltimos, ism va telefon raqamingizni kiriting.',
    receiptTitle: 'Toʻlov muvaffaqiyatli amalga oshirildi!',
    orderNo: 'Chek raqami',
    paidBy: 'Toʻlov turi',
    newOrder: 'Yangi buyurtma',
  },
  ru: {
    eyebrow: 'Онлайн-касса',
    title: 'Касса и Оплата',
    subtitle: 'Выберите блюда, проверьте итог и оплатите удобным способом.',
    cartTitle: 'Выбранные блюда',
    quickAdd: 'Быстрое добавление (хиты)',
    emptyHint: 'Корзина пока пуста. Нажмите на блюдо ниже или выберите в Меню:',
    clear: 'Очистить корзину',
    orderType: 'Тип заказа',
    dineIn: 'В зале',
    delivery: 'Доставка',
    pickup: 'С собой',
    paymentTitle: 'Способ оплаты',
    payme: 'Payme',
    click: 'Click',
    card: 'Uzcard / Humo',
    cash: 'Наличные',
    subtotal: 'Сумма блюд',
    service: 'Обслуживание (10%)',
    deliveryFee: 'Доставка',
    free: 'Бесплатно',
    total: 'Итого к оплате',
    namePh: 'Ваше имя (например, Дильноза)',
    phonePh: 'Телефон (+998 90 123 45 67)',
    notePh: 'Номер стола или адрес (необязательно)',
    payBtn: 'Подтвердить оплату',
    processing: 'Обработка оплаты…',
    errEmpty: 'Сначала добавьте хотя бы одно блюдо.',
    errFields: 'Пожалуйста, укажите имя и телефон.',
    receiptTitle: 'Оплата прошла успешно!',
    orderNo: 'Номер чека',
    paidBy: 'Способ оплаты',
    newOrder: 'Новый заказ',
  },
  en: {
    eyebrow: 'Online Checkout',
    title: 'Kassa & Payment',
    subtitle: 'Select dishes, review your bill and pay with your preferred method.',
    cartTitle: 'Selected Dishes',
    quickAdd: 'Quick add (popular dishes)',
    emptyHint: 'Your cart is empty. Tap a dish below or browse the Menu:',
    clear: 'Clear cart',
    orderType: 'Order type',
    dineIn: 'Dine-in',
    delivery: 'Delivery',
    pickup: 'Takeaway',
    paymentTitle: 'Payment method',
    payme: 'Payme',
    click: 'Click',
    card: 'Uzcard / Humo',
    cash: 'Cash',
    subtotal: 'Subtotal',
    service: 'Service fee (10%)',
    deliveryFee: 'Delivery',
    free: 'Free',
    total: 'Total',
    namePh: 'Your name (e.g. Dilnoza)',
    phonePh: 'Phone (+998 90 123 45 67)',
    notePh: 'Table number or address (optional)',
    payBtn: 'Confirm Payment',
    processing: 'Processing…',
    errEmpty: 'Please add at least one dish first.',
    errFields: 'Please enter your name and phone number.',
    receiptTitle: 'Payment Successful!',
    orderNo: 'Receipt #',
    paidBy: 'Paid via',
    newOrder: 'New Order',
  },
};

export default function KassaSection() {
  const { items, subtotal, addItem, updateQty, removeItem, clearCart, recordOrder } = useCart();
  const { user } = useAuth();
  const { lang } = useLanguage();
  const ui = UI[lang] ?? UI.en;

  const [orderType, setOrderType] = useState('dineIn');
  const [payment, setPayment] = useState('card');
  const [selectedCard, setSelectedCard] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    if (user) {
      if (!name) setName(user.name || '');
      if (!phone) setPhone(user.phone ? `+${user.phone}` : '');
    }
  }, [user, name, phone]);

  const extraFee =
    subtotal === 0 ? 0 : orderType === 'dineIn' ? Math.round(subtotal * 0.1) : orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = subtotal + extraFee;

  const paymentMethods = [
    { id: 'payme', label: ui.payme, icon: Smartphone },
    { id: 'click', label: ui.click, icon: Smartphone },
    { id: 'card', label: ui.card, icon: CreditCard },
    { id: 'cash', label: ui.cash, icon: Banknote },
  ];

  const handlePay = (e) => {
    e.preventDefault();
    if (items.length === 0) {
      setError(ui.errEmpty);
      return;
    }
    if (!name.trim() || !phone.trim()) {
      setError(ui.errFields);
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      const orderNumber = `NB-${Math.floor(1000 + Math.random() * 9000)}`;
      const baseLabel = paymentMethods.find((p) => p.id === payment)?.label ?? payment;
      const boss = getBossCard();
      const paymentLabel =
        payment !== 'cash' ? `${boss.brand} → •••• ${boss.number.slice(-4)}` : baseLabel;
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setReceipt({
        orderNumber,
        paymentLabel,
        items: items.map((it) => ({
          ...it,
          displayName: DISH_TRANSLATIONS[lang]?.[it.id]?.name ?? it.name,
        })),
        subtotal,
        extraFee,
        total,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        addressNote: note.trim(),
        time: timeStr,
      });
      recordOrder({
        orderNumber,
        customerName: name.trim(),
        method: payment,
        total,
        time: timeStr,
      });
      clearCart();
      setLoading(false);
    }, 900);
  };

  return (
    <section id="kassa" aria-labelledby="kassa-title" className="relative scroll-mt-20 bg-brand-cream py-6 sm:py-12 lg:py-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani opacity-45" />

      <div className="relative mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <SectionHeading id="kassa-title" eyebrow={ui.eyebrow} title={ui.title} subtitle={ui.subtitle} />

        <Reveal className="grid gap-5 sm:gap-8 lg:grid-cols-12">
          {/* Left column: Cart items + Quick-add popular dishes */}
          <div className="flex flex-col gap-5 rounded-2xl border border-brand-gold/20 bg-white p-4 shadow-card sm:gap-6 sm:rounded-[2rem] sm:p-8 lg:col-span-7">
            <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3.5 sm:pb-4">
              <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-brand-green sm:gap-2.5 sm:text-2xl">
                <ShoppingBag className="h-5 w-5 text-brand-gold sm:h-6 sm:w-6" aria-hidden="true" />
                {ui.cartTitle}
              </h3>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-stone-400 underline underline-offset-4 hover:text-red-600"
                >
                  {ui.clear}
                </button>
              )}
            </div>

            {items.length > 0 ? (
              <ul className="space-y-3">
                {items.map((item) => {
                  const displayName = DISH_TRANSLATIONS[lang]?.[item.id]?.name ?? item.name;
                  return (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-brand-cream bg-brand-cream-light/60 p-3 sm:flex-nowrap"
                    >
                      <SmartImage src={item.image} alt={displayName} className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate font-serif text-lg font-bold text-brand-brown">{displayName}</h4>
                        <p className="text-sm font-semibold text-brand-gold">{formatPrice(item.price)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          aria-label="Decrease"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-green shadow-sm hover:bg-brand-green hover:text-white"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[1.75rem] text-center text-sm font-bold text-brand-brown">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          aria-label="Increase"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-green text-white shadow-sm hover:bg-brand-green-dark"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="w-28 text-right text-sm font-bold text-brand-green">
                        {formatPrice(item.price * item.qty)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label="Remove"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-stone-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-2xl bg-brand-cream-light p-4 text-sm text-stone-600">{ui.emptyHint}</p>
            )}

            {/* Quick-add popular dishes */}
            <div className="mt-auto border-t border-stone-100 pt-5">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500">{ui.quickAdd}</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {QUICK_DISHES.map((dish) => {
                  const displayName = DISH_TRANSLATIONS[lang]?.[dish.id]?.name ?? dish.name;
                  return (
                    <button
                      key={dish.id}
                      type="button"
                      onClick={() => addItem({ id: dish.id, name: dish.name, price: dish.price, image: dish.image })}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-stone-200 bg-brand-cream-light/50 px-3.5 py-2.5 text-left transition-all hover:border-brand-gold hover:bg-brand-cream"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-brand-brown">{displayName}</span>
                        <span className="block text-xs font-semibold text-brand-gold">{formatPrice(dish.price)}</span>
                      </span>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-green text-white">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Glossy dark-emerald mirror-glass (zerkalniy) Kassa POS panel */}
          <div className="relative overflow-hidden rounded-[2rem] border border-white/30 bg-[#0f3d21]/90 bg-gradient-to-br from-[#14532d]/90 via-[#0e3c20]/85 to-[#092815]/95 p-6 text-brand-cream shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_24px_48px_-12px_rgba(10,41,22,0.5)] backdrop-blur-2xl backdrop-saturate-150 sm:p-8 lg:col-span-5">
            {/* Mirror sheen, ambient glow & subtle suzani texture */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-50" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-gold/25 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-white/5 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent"
            />

            <div className="relative z-10">
              {receipt ? (
                <ReceiptCard receipt={receipt} orderType={orderType} onNewOrder={() => setReceipt(null)} />
              ) : (
                <form onSubmit={handlePay} className="space-y-5">
                  <div className="flex items-center gap-2.5 border-b border-white/15 pb-4">
                    <Receipt className="h-6 w-6 text-brand-gold-light" aria-hidden="true" />
                    <h3 className="font-serif text-2xl font-bold text-brand-cream">{ui.title}</h3>
                  </div>

                  {/* Order type – smoked mirror glass */}
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-gold-light">
                      {ui.orderType}
                    </p>
                    <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/20 bg-white/10 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md">
                      {[
                        { id: 'dineIn', label: ui.dineIn, icon: UtensilsCrossed },
                        { id: 'delivery', label: ui.delivery, icon: Truck },
                        { id: 'pickup', label: ui.pickup, icon: ShoppingBag },
                      ].map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setOrderType(id)}
                          className={`flex flex-col items-center gap-1 rounded-xl py-2 text-xs font-semibold transition-all ${orderType === id
                              ? 'bg-gradient-to-b from-brand-gold-light to-brand-gold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_6px_16px_-4px_rgba(217,119,6,0.55)]'
                              : 'text-brand-cream/80 hover:bg-white/10 hover:text-white'
                            }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment methods – frosted mirror pills */}
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-gold-light">
                      {ui.paymentTitle}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {paymentMethods.map(({ id, label, icon: Icon }) => {
                        const active = payment === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setPayment(id)}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold backdrop-blur-md transition-all ${active
                                ? 'border-amber-200/60 bg-gradient-to-r from-brand-gold to-brand-gold-light text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_18px_-4px_rgba(217,119,6,0.5)]'
                                : 'border-white/20 bg-white/10 text-brand-cream/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] hover:border-white/35 hover:bg-white/15'
                              }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Boss receiving card for electronic transfers (editable right here in Admin Kassa) */}
                  {payment !== 'cash' && <PlasticCardBox mode="pay" allowEdit variant="dark" amount={total} />}

                  {/* Customer inputs – frosted glass */}
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={ui.namePh}
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-brand-cream/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md transition-colors focus:border-brand-gold-light focus:bg-white/15 focus:outline-none"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={ui.phonePh}
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-brand-cream/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md transition-colors focus:border-brand-gold-light focus:bg-white/15 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={ui.notePh}
                      className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-brand-cream/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md transition-colors focus:border-brand-gold-light focus:bg-white/15 focus:outline-none"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs text-red-100 backdrop-blur-md">
                      {error}
                    </p>
                  )}

                  {/* Totals – smoked glass summary card */}
                  <div className="space-y-1.5 rounded-2xl border border-white/20 bg-black/25 p-4 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-md">
                    <div className="flex justify-between text-brand-cream/80">
                      <span>{ui.subtotal}</span>
                      <span>{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-brand-cream/80">
                      <span>{orderType === 'dineIn' ? ui.service : ui.deliveryFee}</span>
                      <span>{extraFee > 0 ? formatPrice(extraFee) : ui.free}</span>
                    </div>
                    <div className="flex justify-between border-t border-white/15 pt-2 text-lg font-bold">
                      <span className="text-brand-cream">{ui.total}</span>
                      <span className="text-brand-gold-light">{formatPrice(total)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-gold w-full border border-amber-200/40 bg-gradient-to-r from-brand-gold via-brand-gold-light to-brand-gold py-4 text-base shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_-6px_rgba(217,119,6,0.55)] disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        {ui.processing}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        {ui.payBtn}
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

