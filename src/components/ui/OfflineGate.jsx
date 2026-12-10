import { useEffect, useState } from 'react';
import { Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { BrandIcon } from './Logo';
import { useLanguage } from '../../context/LanguageContext';
import { SUPABASE_URL } from '../../lib/supabase';

const OFFLINE_UI = {
  uz: {
    badge: 'Aloqa uzildi',
    title: 'Internet aloqasi yoʻq',
    subtitle:
      'Nazirabegim sayti faqat internet bilan ishlaydi. Wi-Fi yoki mobil internetni yoqib, qayta urinib koʻring.',
    retry: 'Qayta tekshirish',
    checking: 'Tekshirilmoqda…',
    stillOffline: 'Hali ham internet aloqasi topilmadi.',
  },
  ru: {
    badge: 'Нет сети',
    title: 'Нет подключения к интернету',
    subtitle:
      'Сайт Nazirabegim работает только при наличии интернета. Включите Wi-Fi или мобильные данные и попробуйте снова.',
    retry: 'Проверить снова',
    checking: 'Проверка…',
    stillOffline: 'Подключение к интернету всё ещё отсутствует.',
  },
  en: {
    badge: 'Offline',
    title: 'No Internet Connection',
    subtitle:
      'Nazirabegim requires an active internet connection. Please turn on Wi-Fi or mobile data and try again.',
    retry: 'Try Again',
    checking: 'Checking…',
    stillOffline: 'Still no internet connection detected.',
  },
};

/**
 * Blocks the entire app whenever the device has no internet connection.
 * Automatically unlocks as soon as the connection is restored.
 */
export default function OfflineGate({ children }) {
  const { lang } = useLanguage();
  const ui = OFFLINE_UI[lang] ?? OFFLINE_UI.en;

  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [checking, setChecking] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      setNotice('');
    };
    const goOffline = () => setIsOnline(false);

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const handleRetry = async () => {
    setChecking(true);
    setNotice('');
    try {
      if (!navigator.onLine) {
        throw new Error('offline');
      }
      // Verify real external internet reachability
      await fetch(`${SUPABASE_URL}/rest/v1/`, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' });
      setIsOnline(true);
    } catch {
      setIsOnline(false);
      setNotice(ui.stillOffline);
    } finally {
      setChecking(false);
    }
  };

  if (isOnline) return children;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="offline-title"
      className="fixed inset-0 z-[200] flex min-h-screen items-center justify-center overflow-hidden bg-[#0a1d12] px-4 text-brand-cream"
    >
      {/* Ambient glows & Uzbek suzani background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-35" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-brand-gold/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-red-500/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md animate-zoom-in overflow-hidden rounded-[2rem] border border-white/25 bg-[#0f3d21]/90 p-8 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_24px_48px_-12px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent"
        />

        {/* Brand mark */}
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <BrandIcon className="h-10 w-10" />
          <span className="font-serif text-2xl font-bold tracking-wide text-white">Nazirabegim</span>
        </div>

        {/* Pulsing WifiOff badge */}
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-red-400/35 bg-red-500/15 text-red-300 shadow-[0_0_30px_rgba(239,68,68,0.25)]">
          <WifiOff className="h-9 w-9 animate-pulse" aria-hidden="true" />
        </div>

        <span className="inline-block rounded-full border border-red-400/35 bg-red-500/15 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-red-200">
          {ui.badge}
        </span>

        <h1 id="offline-title" className="mt-3 font-serif text-3xl font-bold text-white">
          {ui.title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-brand-cream/80">{ui.subtitle}</p>

        {notice && (
          <p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2 text-xs font-medium text-red-200">
            {notice}
          </p>
        )}

        <button
          type="button"
          onClick={handleRetry}
          disabled={checking}
          className="btn-gold mt-7 w-full py-3.5 text-sm disabled:opacity-70"
        >
          {checking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {ui.checking}
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {ui.retry}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

