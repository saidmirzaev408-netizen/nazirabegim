import { useEffect, useState } from 'react';
import {
  ArrowLeft,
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
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import useLockBodyScroll from '../hooks/useLockBodyScroll';
import SmartImage from './ui/SmartImage';
import { formatPrice } from '../data/menuData';
import { DISH_TRANSLATIONS } from '../data/contentTranslations';

const KASSA_TEXT = {
  uz: {
    title: 'Kassa va Savat',
    emptyTitle: 'Savatingiz boʻsh',
    emptySub: 'Menyudan sevimli taomlaringizni tanlang va buyurtma bering.',
    browseMenu: 'Menyuni koʻrish',
    clear: 'Tozalash',
    orderType: 'Buyurtma turi',
    dineIn: 'Zalda',
    delivery: 'Yetkazib berish',
    pickup: 'Olib ketish',
    subtotal: 'Taomlar summasi',
    service: 'Xizmat haqi (10%)',
    deliveryFee: 'Yetkazib berish',
    free: 'Bepul',
    total: 'Jami toʻlov',
    toCheckout: 'Kassaga oʻtish',
    backToCart: 'Savatga qaytish',
    paymentMethod: 'Toʻlov usuli',
    cash: 'Naqd pul',
    card: 'Uzcard / Humo',
    click: 'Click',
    payme: 'Payme',
    nameLabel: 'Ismingiz',
    phoneLabel: 'Telefon raqam',
    noteLabel: 'Stol raqami yoki manzil',
    notePh: 'masalan, 5-stol yoki Yunusobod 4-kvartal',
    payBtn: 'Toʻlovni tasdiqlash',
    processing: 'Toʻlov amalga oshirilmoqda…',
    receiptTitle: 'Toʻlov qabul qilindi!',
    orderNo: 'Buyurtma raqami',
    paidBy: 'Toʻlov usuli',
    newOrder: 'Yangi buyurtma',
    fillRequired: 'Iltimos, ism va telefon raqamingizni kiriting.',
    floatingBtn: 'Kassa',
  },
  ru: {
    title: 'Касса и Корзина',
    emptyTitle: 'Корзина пуста',
    emptySub: 'Выберите любимые блюда из меню, чтобы оформить заказ.',
    browseMenu: 'Открыть меню',
    clear: 'Очистить',
    orderType: 'Тип заказа',
    dineIn: 'В зале',
    delivery: 'Доставка',
    pickup: 'С собой',
    subtotal: 'Сумма блюд',
    service: 'Обслуживание (10%)',
    deliveryFee: 'Доставка',
    free: 'Бесплатно',
    total: 'Итого к оплате',
    toCheckout: 'Перейти к оплате',
    backToCart: 'Назад в корзину',
    paymentMethod: 'Способ оплаты',
    cash: 'Наличные',
    card: 'Uzcard / Humo',
    click: 'Click',
    payme: 'Payme',
    nameLabel: 'Ваше имя',
    phoneLabel: 'Номер телефона',
    noteLabel: 'Номер стола или адрес',
    notePh: 'например, стол №5 или Юнусабад',
    payBtn: 'Подтвердить оплату',
    processing: 'Обработка платежа…',
    receiptTitle: 'Оплата принята!',
    orderNo: 'Номер заказа',
    paidBy: 'Способ оплаты',
    newOrder: 'Новый заказ',
    fillRequired: 'Пожалуйста, укажите имя и номер телефона.',
    floatingBtn: 'Касса',
  },
  en: {
    title: 'Checkout & Cart',
    emptyTitle: 'Your cart is empty',
    emptySub: 'Add your favourite dishes from the menu to place an order.',
    browseMenu: 'Browse Menu',
    clear: 'Clear',
    orderType: 'Order type',
    dineIn: 'Dine-in',
    delivery: 'Delivery',
    pickup: 'Takeaway',
    subtotal: 'Subtotal',
    service: 'Service fee (10%)',
    deliveryFee: 'Delivery fee',
    free: 'Free',
    total: 'Total',
    toCheckout: 'Proceed to Checkout',
    backToCart: 'Back to cart',
    paymentMethod: 'Payment method',
    cash: 'Cash',
    card: 'Uzcard / Humo',
    click: 'Click',
    payme: 'Payme',
    nameLabel: 'Your name',
    phoneLabel: 'Phone number',
    noteLabel: 'Table number or address',
    notePh: 'e.g. Table #5 or 12 Amir Temur Ave',
    payBtn: 'Confirm Payment',
    processing: 'Processing payment…',
    receiptTitle: 'Payment Confirmed!',
    orderNo: 'Order number',
    paidBy: 'Payment method',
    newOrder: 'New Order',
    fillRequired: 'Please enter your name and phone number.',
    floatingBtn: 'Checkout',
  },
};

const DELIVERY_FEE = 20000;

export default function CartDrawer() {
  const { items, isOpen, totalItems, subtotal, updateQty, removeItem, clearCart, openCart, closeCart } = useCart();
  const { user } = useAuth();
  const { lang } = useLanguage();
  const k = KASSA_TEXT[lang] ?? KASSA_TEXT.en;

  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'receipt'
  const [orderType, setOrderType] = useState('dineIn'); // 'dineIn' | 'delivery' | 'pickup'
  const [payment, setPayment] = useState('payme'); // 'cash' | 'card' | 'click' | 'payme'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [addressNote, setAddressNote] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState(null);

  useLockBodyScroll(isOpen);

  // Auto-fill from logged-in user
  useEffect(() => {
    if (user) {
      if (!customerName) setCustomerName(user.name || '');
      if (!customerPhone) setCustomerPhone(user.phone ? `+${user.phone}` : '');
    }
  }, [user, customerName, customerPhone]);

  // Close with Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, closeCart]);

  const extraFee = orderType === 'dineIn' ? Math.round(subtotal * 0.1) : orderType === 'delivery' ? DELIVERY_FEE : 0;
  const total = subtotal + extraFee;

  const paymentOptions = [
    { id: 'payme', label: k.payme, icon: Smartphone },
    { id: 'click', label: k.click, icon: Smartphone },
    { id: 'card', label: k.card, icon: CreditCard },
    { id: 'cash', label: k.cash, icon: Banknote },
  ];

  const handleConfirmPayment = (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setError(k.fillRequired);
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      const orderNumber = `NB-${Math.floor(1000 + Math.random() * 9000)}`;
      const paymentLabel = paymentOptions.find((p) => p.id === payment)?.label ?? payment;
      setReceipt({
        orderNumber,
        items: items.map((it) => ({
          ...it,
          displayName: DISH_TRANSLATIONS[lang]?.[it.id]?.name ?? it.name,
        })),
        subtotal,
        extraFee,
        total,
        paymentLabel,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        addressNote: addressNote.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      clearCart();
      setLoading(false);
      setStep('receipt');
    }, 1000);
  };

  const handleClose = () => {
    closeCart();
    if (step === 'receipt') {
      setTimeout(() => {
        setStep('cart');
        setReceipt(null);
      }, 300);
    }
  };

  return (
    <>
      {/* Floating quick-kassa pill when there are items in the cart */}
      {!isOpen && totalItems > 0 && (
        <button
          type="button"
          onClick={openCart}
          className="fixed bottom-5 right-5 z-40 inline-flex animate-zoom-in items-center gap-3 rounded-full bg-brand-green px-5 py-3.5 text-brand-cream shadow-2xl ring-2 ring-brand-gold transition-transform duration-200 hover:-translate-y-1 hover:bg-brand-green-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-gold"
        >
          <span className="relative inline-flex">
            <ShoppingBag className="h-5 w-5 text-brand-gold-light" aria-hidden="true" />
            <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-gold px-1 text-[11px] font-bold text-white">
              {totalItems}
            </span>
          </span>
          <span className="text-sm font-semibold">{k.floatingBtn}</span>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-brand-gold-light">
            {formatPrice(subtotal)}
          </span>
        </button>
      )}

      {/* Backdrop & Slide-over Kassa Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={k.title}
          onClick={(e) => e.target === e.currentTarget && handleClose()}
          className="fixed inset-0 z-[70] flex justify-end bg-brand-brown/70 backdrop-blur-sm animate-fade-in"
        >
          <div className="flex h-full w-full max-w-md flex-col bg-brand-cream-light shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between bg-brand-green bg-suzani-light px-6 py-5 text-brand-cream">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gold/20 text-brand-gold-light">
                  {step === 'receipt' ? (
                    <Receipt className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <ShoppingBag className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <h2 className="font-serif text-xl font-bold leading-tight">{k.title}</h2>
                  {step !== 'receipt' && totalItems > 0 && (
                    <p className="text-xs text-brand-cream/75">
                      {totalItems} · {formatPrice(total)}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-brand-cream transition-colors hover:bg-brand-gold hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {step === 'receipt' && receipt ? (
                <div className="animate-zoom-in rounded-3xl border border-brand-gold/30 bg-white p-6 text-center shadow-card">
                  <span className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-brand-green">
                    <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-brand-green">{k.receiptTitle}</h3>
                  <p className="mt-1 text-sm text-stone-500">
                    {k.orderNo}: <strong className="text-brand-brown">#{receipt.orderNumber}</strong> · {receipt.time}
                  </p>

                  <div className="my-5 border-y border-dashed border-stone-200 py-4 text-left text-sm">
                    <ul className="space-y-2">
                      {receipt.items.map((item) => (
                        <li key={item.id} className="flex justify-between gap-2 text-stone-700">
                          <span>
                            {item.displayName} × {item.qty}
                          </span>
                          <span className="font-medium">{formatPrice(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    {receipt.extraFee > 0 && (
                      <div className="mt-2 flex justify-between text-stone-500">
                        <span>{orderType === 'dineIn' ? k.service : k.deliveryFee}</span>
                        <span>{formatPrice(receipt.extraFee)}</span>
                      </div>
                    )}
                    <div className="mt-3 flex justify-between border-t border-stone-100 pt-3 text-base font-bold text-brand-green">
                      <span>{k.total}</span>
                      <span className="text-brand-gold">{formatPrice(receipt.total)}</span>
                    </div>
                  </div>

                  <div className="space-y-1 text-xs text-stone-500">
                    <p>
                      {k.paidBy}: <strong className="text-brand-brown">{receipt.paymentLabel}</strong>
                    </p>
                    <p>
                      {receipt.customerName} · {receipt.customerPhone}
                    </p>
                    {receipt.addressNote && <p>{receipt.addressNote}</p>}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setStep('cart');
                      setReceipt(null);
                      closeCart();
                    }}
                    className="btn-green mt-6 w-full"
                  >
                    {k.newOrder}
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <span className="mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full bg-brand-cream text-brand-gold">
                    <ShoppingBag className="h-10 w-10" aria-hidden="true" />
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-brand-green">{k.emptyTitle}</h3>
                  <p className="mt-2 max-w-xs text-sm text-stone-500">{k.emptySub}</p>
                  <a
                    href="#menu"
                    onClick={closeCart}
                    className="btn-gold mt-6"
                  >
                    <UtensilsCrossed className="h-4 w-4" aria-hidden="true" />
                    {k.browseMenu}
                  </a>
                </div>
              ) : step === 'cart' ? (
                <div className="space-y-5">
                  {/* Order type pills */}
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-500">{k.orderType}</p>
                    <div className="grid grid-cols-3 gap-2 rounded-2xl bg-brand-cream/70 p-1">
                      {[
                        { id: 'dineIn', label: k.dineIn, icon: UtensilsCrossed },
                        { id: 'delivery', label: k.delivery, icon: Truck },
                        { id: 'pickup', label: k.pickup, icon: ShoppingBag },
                      ].map(({ id, label, icon: Icon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setOrderType(id)}
                          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold transition-all ${
                            orderType === id
                              ? 'bg-brand-green text-brand-cream shadow'
                              : 'text-brand-brown/75 hover:text-brand-green'
                          }`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Items list */}
                  <ul className="space-y-3">
                    {items.map((item) => {
                      const displayName = DISH_TRANSLATIONS[lang]?.[item.id]?.name ?? item.name;
                      return (
                        <li
                          key={item.id}
                          className="flex items-center gap-3 rounded-2xl border border-brand-cream bg-white p-3 shadow-sm"
                        >
                          <SmartImage
                            src={item.image}
                            alt={displayName}
                            className="h-16 w-16 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <h3 className="truncate font-serif text-base font-bold text-brand-brown">{displayName}</h3>
                            <p className="text-sm font-semibold text-brand-gold">{formatPrice(item.price)}</p>
                            <div className="mt-2 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -1)}
                                aria-label="Decrease quantity"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-cream text-brand-green hover:bg-brand-green hover:text-white"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-[1.5rem] text-center text-sm font-bold text-brand-brown">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, 1)}
                                aria-label="Increase quantity"
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-green text-white hover:bg-brand-green-dark"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label="Remove item"
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-stone-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs font-medium text-stone-400 underline underline-offset-4 hover:text-red-600"
                  >
                    {k.clear}
                  </button>
                </div>
              ) : (
                <form id="kassa-form" onSubmit={handleConfirmPayment} className="space-y-5">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-green hover:text-brand-gold"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {k.backToCart}
                  </button>

                  {error && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
                      {error}
                    </p>
                  )}

                  {/* Payment method cards */}
                  <div>
                    <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-stone-500">
                      {k.paymentMethod}
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {paymentOptions.map(({ id, label, icon: Icon }) => {
                        const active = payment === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setPayment(id)}
                            className={`flex items-center gap-2.5 rounded-2xl border-2 px-3.5 py-3 text-left text-sm font-semibold transition-all ${
                              active
                                ? 'border-brand-gold bg-brand-green text-brand-cream shadow-md'
                                : 'border-stone-200 bg-white text-brand-brown hover:border-brand-gold/50'
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 ${active ? 'text-brand-gold-light' : 'text-brand-green'}`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Customer inputs */}
                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="kassa-name" className="mb-1.5 block text-sm font-semibold text-brand-brown">
                        {k.nameLabel} <span className="text-brand-gold">*</span>
                      </label>
                      <input
                        id="kassa-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Dilnoza Karimova"
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-brand-brown focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="kassa-phone" className="mb-1.5 block text-sm font-semibold text-brand-brown">
                        {k.phoneLabel} <span className="text-brand-gold">*</span>
                      </label>
                      <input
                        id="kassa-phone"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-brand-brown focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                      />
                    </div>
                    <div>
                      <label htmlFor="kassa-note" className="mb-1.5 block text-sm font-semibold text-brand-brown">
                        {k.noteLabel}
                      </label>
                      <input
                        id="kassa-note"
                        type="text"
                        value={addressNote}
                        onChange={(e) => setAddressNote(e.target.value)}
                        placeholder={k.notePh}
                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-brand-brown focus:border-brand-green focus:outline-none focus:ring-2 focus:ring-brand-green/20"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Footer totals & CTA */}
            {step !== 'receipt' && items.length > 0 && (
              <div className="border-t border-brand-cream bg-white p-5 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.12)]">
                <div className="mb-4 space-y-1.5 text-sm">
                  <div className="flex justify-between text-stone-500">
                    <span>{k.subtotal}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-stone-500">
                    <span>{orderType === 'dineIn' ? k.service : k.deliveryFee}</span>
                    <span>{extraFee > 0 ? formatPrice(extraFee) : k.free}</span>
                  </div>
                  <div className="flex justify-between border-t border-stone-100 pt-2 text-lg font-bold text-brand-green">
                    <span>{k.total}</span>
                    <span className="text-brand-gold">{formatPrice(total)}</span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="btn-gold w-full py-3.5 text-base"
                  >
                    <Receipt className="h-5 w-5" aria-hidden="true" />
                    {k.toCheckout}
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="kassa-form"
                    disabled={loading}
                    className="btn-green w-full py-3.5 text-base disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        {k.processing}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                        {k.payBtn} · {formatPrice(total)}
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

