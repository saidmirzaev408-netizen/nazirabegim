import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe, Search } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * Searchable language selector dropdown (12 languages).
 * Variants:
 * - "solid"       → light navbar
 * - "transparent" → over dark hero
 * - "dark"        → dark auth pages
 */
export default function LanguageSwitcher({ variant = 'solid', align = 'right' }) {
  const { lang, setLang, currentLang, languages, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const filtered = languages.filter(
    (l) =>
      l.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      l.short.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const triggerStyles = {
    solid:
      'border border-white/70 bg-white/55 text-brand-green backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] hover:bg-white/80',
    transparent:
      'border border-white/25 bg-white/10 text-brand-cream backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] hover:bg-white/20',
    dark: 'border border-[#25322e] bg-[#151f1c] text-white hover:border-[#3dbaa9]',
  }[variant];

  const isDark = variant === 'dark';

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setQuery('');
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Language: ${currentLang.name}`}
        className={`inline-flex h-9 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold uppercase tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold sm:h-10 sm:gap-1.5 sm:px-3 sm:text-xs ${triggerStyles}`}
      >
        <Globe className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" aria-hidden="true" />
        <span>{currentLang.short}</span>
        <ChevronDown
          className={`h-3 w-3 transition-transform duration-200 sm:h-3.5 sm:w-3.5 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          className={`absolute top-12 z-[70] w-56 animate-fade-in overflow-hidden rounded-2xl border shadow-xl ${
            align === 'left' ? 'left-0' : 'right-0'
          } ${
            isDark
              ? 'border-[#25322e] bg-[#111b18] text-white'
              : 'border-brand-cream bg-white text-brand-brown'
          }`}
        >
          {/* Search filter */}
          <div className={`border-b p-2 ${isDark ? 'border-[#25322e]' : 'border-stone-100'}`}>
            <div className="relative">
              <Search
                className={`pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 ${
                  isDark ? 'text-[#9aa8a3]' : 'text-stone-400'
                }`}
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchLang}
                autoFocus
                className={`w-full rounded-xl py-1.5 pl-8 pr-2.5 text-xs focus:outline-none ${
                  isDark
                    ? 'bg-[#151f1c] text-white placeholder:text-[#9aa8a3]/70 focus:ring-1 focus:ring-[#3dbaa9]'
                    : 'bg-brand-cream-light text-brand-brown placeholder:text-stone-400 focus:ring-1 focus:ring-brand-gold'
                }`}
              />
            </div>
          </div>

          <ul role="listbox" aria-label="Languages" className="max-h-64 overflow-y-auto p-1.5">
            {filtered.map((item) => {
              const active = item.code === lang;
              return (
                <li key={item.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      setLang(item.code);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                      active
                        ? isDark
                          ? 'bg-[#3dbaa9]/20 font-semibold text-[#5fd3c1]'
                          : 'bg-brand-green text-brand-cream font-semibold'
                        : isDark
                          ? 'text-[#9aa8a3] hover:bg-[#151f1c] hover:text-white'
                          : 'text-brand-brown hover:bg-brand-cream'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`inline-block w-6 text-[11px] font-bold uppercase ${
                          active
                            ? isDark
                              ? 'text-[#3dbaa9]'
                              : 'text-brand-gold-light'
                            : isDark
                              ? 'text-[#9aa8a3]/70'
                              : 'text-stone-400'
                        }`}
                      >
                        {item.short}
                      </span>
                      <span>{item.name}</span>
                    </span>
                    {active && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

