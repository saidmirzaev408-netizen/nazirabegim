import { useEffect, useState } from 'react';
import { Check, Copy, Download, QrCode, Smartphone, Wifi, X } from 'lucide-react';
import { BrandIcon } from './Logo';
import useLockBodyScroll from '../../hooks/useLockBodyScroll';
import { useLanguage } from '../../context/LanguageContext';

const STORAGE_KEY = 'nazirabegim_qr_url';

const QR_UI = {
  uz: {
    badge: 'Mobil versiya',
    title: 'Telefonda ochish',
    subtitle: 'Telefon kamerasi bilan QR-kodni skanerlang — Nazirabegim sayti darhol telefoningizda ochiladi.',
    urlLabel: 'Sayt manzili (yoki Wi-Fi Network IP)',
    localhostTip:
      'Hozir kompyuterda "localhost" ochiq. Telefonda ochilishi uchun terminaldagi "Network: http://192.168.x.x:5173" manzilini shu yerga kiriting (telefon va kompyuter bitta Wi-Fi da boʻlishi kerak).',
    copy: 'Nusxalash',
    copied: 'Nusxalandi!',
    download: 'QR yuklab olish',
    targets: {
      home: 'Bosh sahifa',
      menu: 'Menyu',
      rooms: 'Xonalar',
      kassa: 'Kassa',
    },
    cardTitle: 'Telefonda ochish (QR)',
    cardDesc: 'Kamerangizni yoʻnaltiring va saytni telefonda koʻring',
    openBig: 'Kattalashtirish',
  },
  ru: {
    badge: 'Мобильная версия',
    title: 'Открыть на телефоне',
    subtitle: 'Отсканируйте QR-код камерой телефона — сайт Nazirabegim сразу откроется на вашем смартфоне.',
    urlLabel: 'Адрес сайта (или Wi-Fi Network IP)',
    localhostTip:
      'Сейчас открыт "localhost". Чтобы открыть на телефоне, вставьте сюда адрес "Network: http://192.168.x.x:5173" из терминала Vite (телефон и ПК должны быть в одном Wi-Fi).',
    copy: 'Копировать',
    copied: 'Скопировано!',
    download: 'Скачать QR',
    targets: {
      home: 'Главная',
      menu: 'Меню',
      rooms: 'Комнаты',
      kassa: 'Касса',
    },
    cardTitle: 'Открыть на телефоне (QR)',
    cardDesc: 'Наведите камеру, чтобы открыть сайт на смартфоне',
    openBig: 'Увеличить',
  },
  en: {
    badge: 'Mobile Access',
    title: 'Open on Your Phone',
    subtitle: 'Scan the QR code with your phone camera to open Nazirabegim instantly on mobile.',
    urlLabel: 'Site URL (or local Wi-Fi Network IP)',
    localhostTip:
      'You are viewing "localhost". To open on your phone, paste the "Network: http://192.168.x.x:5173" URL from your Vite terminal (phone and PC must be on the same Wi-Fi).',
    copy: 'Copy link',
    copied: 'Copied!',
    download: 'Download QR',
    targets: {
      home: 'Home',
      menu: 'Menu',
      rooms: 'Rooms',
      kassa: 'Checkout',
    },
    cardTitle: 'Open on Mobile (QR)',
    cardDesc: 'Point your phone camera to launch the site',
    openBig: 'Enlarge',
  },
};

function getInitialBaseUrl() {
  if (typeof window === 'undefined') return 'https://nazirabegim.uz';
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return saved;
  } catch {
    // ignore
  }
  return window.location.origin;
}

export function buildQrImageUrl(url, size = 240) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=10&color=14532d&bgcolor=fffdf7&data=${encodeURIComponent(
    url,
  )}`;
}

/** Luxury modal with live editable URL, section tabs, copy & download */
export default function QrShareModal({ isOpen, onClose }) {
  const { lang } = useLanguage();
  const ui = QR_UI[lang] ?? QR_UI.en;

  const [baseUrl, setBaseUrl] = useState(getInitialBaseUrl);
  const [section, setSection] = useState('home');
  const [copied, setCopied] = useState(false);

  useLockBodyScroll(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanBase = baseUrl.trim().replace(/\/+$/, '') || window.location.origin;
  const fullUrl = section === 'home' ? cleanBase : `${cleanBase}/#${section}`;
  const isLocalhost = /localhost|127\.0\.0\.1/i.test(cleanBase);
  const qrSrc = buildQrImageUrl(fullUrl, 260);

  const handleUrlChange = (e) => {
    const next = e.target.value;
    setBaseUrl(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ui.title}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-[80] flex animate-fade-in items-center justify-center bg-brand-brown/80 p-4 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md animate-zoom-in overflow-hidden rounded-[2rem] border border-brand-gold/40 bg-brand-green bg-suzani-light text-brand-cream shadow-2xl">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-brand-cream transition-colors hover:bg-brand-gold hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="p-6 text-center sm:p-7">
          {/* Header */}
          <div className="mb-4 flex flex-col items-center">
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-brand-gold/40 bg-brand-gold/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-brand-gold-light">
              <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
              {ui.badge}
            </span>
            <h2 className="font-serif text-2xl font-bold text-brand-cream sm:text-3xl">{ui.title}</h2>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-brand-cream/80">{ui.subtitle}</p>
          </div>

          {/* Section target pills */}
          <div className="mb-4 flex flex-wrap justify-center gap-1.5">
            {Object.entries(ui.targets).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSection(key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                  section === key
                    ? 'bg-brand-gold text-white shadow'
                    : 'bg-white/10 text-brand-cream/80 hover:bg-white/20 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Luxury golden-framed QR code */}
          <div className="mx-auto inline-flex flex-col items-center rounded-3xl border-2 border-brand-gold/70 bg-[#fffdf7] p-4 shadow-xl">
            <div className="relative">
              <img
                src={qrSrc}
                alt={`QR code for ${fullUrl}`}
                className="h-48 w-48 rounded-xl sm:h-52 sm:w-52"
              />
              {/* Center brand badge */}
              <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fffdf7] p-1 shadow">
                <BrandIcon className="h-9 w-9" />
              </span>
            </div>
            <p className="mt-2 font-serif text-sm font-bold tracking-wider text-brand-green">NAZIRABEGIM</p>
          </div>

          {/* Editable URL / Network IP */}
          <div className="mt-5 text-left">
            <label htmlFor="qr-url-input" className="mb-1.5 block text-xs font-semibold text-brand-gold-light">
              {ui.urlLabel}
            </label>
            <input
              id="qr-url-input"
              type="url"
              value={baseUrl}
              onChange={handleUrlChange}
              placeholder="http://192.168.1.5:5173"
              className="w-full rounded-xl border border-brand-cream/25 bg-brand-green-dark/80 px-3.5 py-2.5 font-mono text-xs text-white placeholder:text-brand-cream/45 focus:border-brand-gold-light focus:outline-none"
            />
            {isLocalhost && (
              <p className="mt-2 flex items-start gap-2 rounded-xl border border-brand-gold/35 bg-brand-gold/15 p-2.5 text-[11px] leading-snug text-brand-cream">
                <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-brand-gold-light" aria-hidden="true" />
                <span>{ui.localhostTip}</span>
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-brand-cream/30 bg-white/10 px-4 py-2.5 text-xs font-semibold text-brand-cream transition-colors hover:bg-white/20"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
              {copied ? ui.copied : ui.copy}
            </button>
            <a
              href={qrSrc}
              download="nazirabegim-qr.png"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold flex-1 py-2.5 text-xs"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {ui.download}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Compact decorative QR card for the Contact section */
export function QrMiniCard({ onOpenModal }) {
  const { lang } = useLanguage();
  const ui = QR_UI[lang] ?? QR_UI.en;
  const url = getInitialBaseUrl();

  return (
    <div className="flex items-center justify-between gap-4 rounded-3xl border border-brand-gold/30 bg-brand-green bg-suzani-light p-5 text-brand-cream shadow-card">
      <div className="flex items-center gap-4">
        <div className="shrink-0 rounded-2xl border-2 border-brand-gold/60 bg-[#fffdf7] p-1.5 shadow">
          <img src={buildQrImageUrl(url, 120)} alt={ui.cardTitle} className="h-16 w-16 rounded-lg" />
        </div>
        <div>
          <h3 className="flex items-center gap-1.5 font-serif text-lg font-bold text-brand-cream">
            <QrCode className="h-4 w-4 text-brand-gold-light" aria-hidden="true" />
            {ui.cardTitle}
          </h3>
          <p className="mt-0.5 text-xs text-brand-cream/80">{ui.cardDesc}</p>
        </div>
      </div>
      <button type="button" onClick={onOpenModal} className="btn-gold shrink-0 px-4 py-2 text-xs">
        {ui.openBig}
      </button>
    </div>
  );
}

