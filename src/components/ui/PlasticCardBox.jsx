import { useEffect, useState } from 'react';
import { Check, Copy, CreditCard, ExternalLink, Pencil, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { formatPrice } from '../../data/menuData';

export const BOSS_CARD_KEY = 'nazirabegim_boss_card';

const DEFAULT_BOSS_CARD = {
  number: '8600 1234 5678 9012',
  holder: 'NAZIRABEGIM',
  brand: 'UZCARD',
};

const CARD_UI = {
  uz: {
    payTitle: 'Toʻlov uchun karta raqami',
    payHint: 'Karta raqamini nusxalab, Payme / Click / Bank ilovasi orqali oʻtkazing:',
    adminTitle: 'Boshliq kartasi (Pul tushadigan karta)',
    adminSub: 'Mehmonlar toʻlov qilganda aynan shu karta raqami koʻrinadi va pul shu yerga hisoblanadi.',
    editBtn: 'Kartani oʻzgartirish',
    cancelBtn: 'Bekor qilish',
    numberPh: '8600 1234 5678 9012',
    holderPh: 'Karta egasi (masalan, SAID MIRZAEV)',
    saveBtn: 'Boshliq kartasini saqlash',
    savedOk: 'Boshliq kartasi saqlandi! Endi barcha toʻlovlarda shu karta koʻrinadi.',
    errNum: '16 xonali karta raqamini toʻliq kiriting.',
    copy: 'Nusxalash',
    copied: 'Nusxalandi!',
    amountLabel: 'Oʻtkazma summasi:',
  },
  ru: {
    payTitle: 'Карта для перевода оплаты',
    payHint: 'Скопируйте номер карты и переведите через Payme / Click / банковское приложение:',
    adminTitle: 'Карта руководителя (для приёма оплат)',
    adminSub: 'Гости увидят этот номер карты при оплате, и все переводы будут поступать сюда.',
    editBtn: 'Изменить карту',
    cancelBtn: 'Отмена',
    numberPh: '8600 1234 5678 9012',
    holderPh: 'Владелец карты (например, SAID MIRZAEV)',
    saveBtn: 'Сохранить карту',
    savedOk: 'Карта руководителя сохранена! Теперь она отображается при оплате.',
    errNum: 'Введите полный 16-значный номер карты.',
    copy: 'Копировать',
    copied: 'Скопировано!',
    amountLabel: 'Сумма перевода:',
  },
  en: {
    payTitle: 'Card for Payment Transfer',
    payHint: 'Copy the card number and transfer via Payme / Click / banking app:',
    adminTitle: 'Owner Receiving Card',
    adminSub: 'Guests will see this card number at checkout and transfer payments here.',
    editBtn: 'Edit Card',
    cancelBtn: 'Cancel',
    numberPh: '8600 1234 5678 9012',
    holderPh: 'Cardholder name (e.g. SAID MIRZAEV)',
    saveBtn: 'Save Receiving Card',
    savedOk: 'Receiving card saved! It is now shown on checkout.',
    errNum: 'Please enter a full 16-digit card number.',
    copy: 'Copy',
    copied: 'Copied!',
    amountLabel: 'Amount to transfer:',
  },
};

export function detectCardBrand(digits) {
  if (digits.startsWith('8600') || digits.startsWith('5614')) return 'UZCARD';
  if (digits.startsWith('9860')) return 'HUMO';
  if (digits.startsWith('4')) return 'VISA';
  if (digits.startsWith('5')) return 'MASTERCARD';
  return 'CARD';
}

export function formatCardNumber(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function getBossCard() {
  try {
    const raw = localStorage.getItem(BOSS_CARD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.number) return parsed;
    }
  } catch {
    // ignore
  }
  return DEFAULT_BOSS_CARD;
}

/**
 * mode="pay"   → Displays the Boss's receiving card number with 1-click Copy & Payme/Click shortcuts.
 * mode="admin" → Lets the Admin set/update the Boss's receiving card number & cardholder name.
 */
export default function PlasticCardBox({ mode = 'pay', allowEdit = false, variant = 'dark', amount = 0, onCardChange }) {
  const { lang } = useLanguage();
  const ui = CARD_UI[lang] ?? CARD_UI.en;
  const isDark = variant === 'dark';
  const canEdit = mode === 'admin' || allowEdit;

  const [bossCard, setBossCard] = useState(getBossCard);
  const [editing, setEditing] = useState(false);
  const [numInput, setNumInput] = useState(bossCard.number);
  const [holderInput, setHolderInput] = useState(bossCard.holder);
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  // Keep synced if changed in another tab or component
  useEffect(() => {
    const sync = () => setBossCard(getBossCard());
    const onStorage = (e) => {
      if (e.key === BOSS_CARD_KEY) sync();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('boss-card-updated', sync);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('boss-card-updated', sync);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(bossCard.number.replace(/\s/g, ''));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    const digits = numInput.replace(/\D/g, '');
    if (digits.length !== 16) {
      setErr(ui.errNum);
      return;
    }
    const updated = {
      number: formatCardNumber(digits),
      holder: holderInput.trim().toUpperCase() || 'NAZIRABEGIM',
      brand: detectCardBrand(digits),
    };
    try {
      localStorage.setItem(BOSS_CARD_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event('boss-card-updated'));
    } catch {
      // ignore
    }
    setBossCard(updated);
    onCardChange?.(updated);
    setEditing(false);
    setErr('');
    setSavedMsg(ui.savedOk);
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const displayBrand = editing ? detectCardBrand(numInput.replace(/\D/g, '')) : bossCard.brand;
  const displayNumber = editing ? numInput || '8600 •••• •••• ••••' : bossCard.number;
  const displayHolder = editing ? holderInput.toUpperCase() || 'NAZIRABEGIM' : bossCard.holder;

  const containerClass = isDark
    ? 'rounded-2xl border border-white/25 bg-black/25 p-4 backdrop-blur-md'
    : 'rounded-2xl border border-brand-gold/35 bg-white p-4 shadow-sm';

  return (
    <div className={`animate-fade-in space-y-3 ${containerClass}`}>
      <div className="flex items-center justify-between gap-2">
        <span
          className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${
            isDark ? 'text-brand-gold-light' : 'text-brand-green'
          }`}
        >
          <CreditCard className="h-4 w-4" aria-hidden="true" />
          {mode === 'admin' ? ui.adminTitle : ui.payTitle}
        </span>

        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setEditing((v) => !v);
              setNumInput(bossCard.number);
              setHolderInput(bossCard.holder);
              setErr('');
            }}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-gold/40 bg-brand-gold/20 px-3 py-1 text-[11px] font-semibold text-brand-gold-light transition-colors hover:bg-brand-gold hover:text-white"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            {editing ? ui.cancelBtn : ui.editBtn}
          </button>
        )}
      </div>

      <p className={`text-xs leading-relaxed ${isDark ? 'text-brand-cream/75' : 'text-stone-500'}`}>
        {mode === 'admin' ? ui.adminSub : ui.payHint}
      </p>

      {/* Luxury Visual Receiving Card */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-200/40 bg-gradient-to-br from-[#0f4c3a] via-[#14532d] to-[#1e293b] p-4 text-white shadow-lg">
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-brand-gold/30 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <span className="inline-block h-6 w-9 rounded-md border border-amber-200/60 bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 shadow-inner" />
          <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs font-bold tracking-widest text-amber-300">
            {displayBrand}
          </span>
        </div>

        <p className="relative mt-4 whitespace-nowrap font-mono text-[15px] font-bold tracking-[0.14em] text-white sm:text-base">
          {displayNumber}
        </p>

        <div className="relative mt-3 flex items-center justify-between gap-2 text-[11px] uppercase text-white/80">
          <span className="truncate font-semibold tracking-wider">{displayHolder}</span>
          <div className="flex shrink-0 items-center gap-2">
            {mode === 'pay' && amount > 0 && (
              <span className="font-mono text-xs font-bold text-amber-300">{formatPrice(amount)}</span>
            )}
            {!editing && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[11px] font-semibold normal-case text-white backdrop-blur transition-colors hover:bg-brand-gold"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? ui.copied : ui.copy}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Edit card form (inline, available in Admin Kassa) */}
      {canEdit && editing && (
        <div className="animate-fade-in space-y-2.5 rounded-xl border border-white/15 bg-black/25 p-3">
          <input
            type="text"
            inputMode="numeric"
            value={numInput}
            onChange={(e) => {
              setNumInput(formatCardNumber(e.target.value));
              setErr('');
            }}
            placeholder={ui.numberPh}
            className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-brand-cream/45 focus:border-brand-gold-light focus:outline-none"
          />
          <input
            type="text"
            value={holderInput}
            onChange={(e) => setHolderInput(e.target.value)}
            placeholder={ui.holderPh}
            className="w-full rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-brand-cream/45 focus:border-brand-gold-light focus:outline-none"
          />
          {err && <p className="text-xs font-medium text-red-300">{err}</p>}
          <button type="button" onClick={handleSave} className="btn-gold w-full py-2.5 text-xs">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {ui.saveBtn}
          </button>
        </div>
      )}

      {/* Payme / Click quick transfer buttons on payment view */}
      {mode === 'pay' && !editing && (
        <div className="grid grid-cols-2 gap-2">
          <a
            href="https://payme.uz"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
              isDark
                ? 'border-[#3dbaa9]/40 bg-[#3dbaa9]/15 text-[#5fd3c1] hover:bg-[#3dbaa9]/25'
                : 'border-[#3dbaa9]/40 bg-[#3dbaa9]/10 text-[#0f766e] hover:bg-[#3dbaa9]/20'
            }`}
          >
            Payme <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://my.click.uz"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
              isDark
                ? 'border-sky-400/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25'
                : 'border-sky-400/40 bg-sky-50 text-sky-700 hover:bg-sky-100'
            }`}
          >
            Click <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}

      {savedMsg && <p className="text-xs font-medium text-emerald-300">{savedMsg}</p>}
    </div>
  );
}
