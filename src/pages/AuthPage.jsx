import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, LogOut } from 'lucide-react';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import { BrandIcon } from '../components/ui/Logo';
import { Link, navigate } from '../router';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AuthPage({ mode = 'login' }) {
  const isLogin = mode === 'login';
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const [justAuthed, setJustAuthed] = useState(null);

  useEffect(() => {
    setJustAuthed(null);
  }, [mode]);

  const handleSuccess = (authedUser) => {
    setJustAuthed({
      user: authedUser,
      message: isLogin ? t.auth.loginSuccess : t.auth.registerSuccess,
    });
  };

  return (
    <div className="auth-dark relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#0c1412] px-4 py-10 text-white sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#3dbaa9]/10 blur-3xl"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-30" />

      <main className="relative mx-auto w-full max-w-[460px]">
        {/* Top bar: brand wordmark + language switcher + back home */}
        <div className="mb-8 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-serif text-3xl font-bold tracking-wide text-[#3dbaa9] transition-colors hover:text-[#5fd3c1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9]"
          >
            <BrandIcon className="h-10 w-10" />
            Nazirabegim
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitcher variant="dark" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[#9aa8a3] transition-colors hover:bg-[#111b18] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{t.auth.backHome}</span>
            </Link>
          </div>
        </div>

        {/* Clean 2-Tab Segmented Switcher: Kirish / Roʻyxatdan oʻtish (no visible Admin tab) */}
        <div
          role="tablist"
          aria-label={`${t.auth.loginTab} / ${t.auth.registerTab}`}
          className="mb-9 grid grid-cols-2 rounded-2xl bg-[#2a3833] p-1"
        >
          <Link
            to="/login"
            role="tab"
            aria-selected={isLogin}
            className={`flex h-12 items-center justify-center rounded-xl text-[15px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9] ${
              isLogin
                ? 'border-2 border-[#f59e0b] bg-[#111b18] text-white shadow-sm'
                : 'text-[#9aa8a3] hover:text-white'
            }`}
          >
            {t.auth.loginTab}
          </Link>

          <Link
            to="/register"
            role="tab"
            aria-selected={!isLogin}
            className={`flex h-12 items-center justify-center rounded-xl text-[15px] font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9] ${
              !isLogin
                ? 'border-2 border-[#f59e0b] bg-[#111b18] text-white shadow-sm'
                : 'text-[#9aa8a3] hover:text-white'
            }`}
          >
            {t.auth.registerTab}
          </Link>
        </div>

        {justAuthed ? (
          <section
            role="status"
            className="animate-zoom-in rounded-2xl border border-[#25322e] bg-[#111b18] p-8 text-center"
          >
            <span className="mx-auto mb-5 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#3dbaa9]/15 text-[#3dbaa9]">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </span>
            <h1 className="font-serif text-3xl font-bold text-white">
              {t.auth.welcome}, {justAuthed.user.name.split(' ')[0]}!
            </h1>
            <p className="mt-3 text-[15px] text-[#9aa8a3]">{justAuthed.message}</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-7 inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#3dbaa9] text-base font-semibold text-[#0c1412] transition-colors hover:bg-[#5fd3c1] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111b18]"
            >
              {t.auth.goHome}
            </button>
          </section>
        ) : user ? (
          <section className="animate-fade-in rounded-2xl border border-[#25322e] bg-[#111b18] p-8 text-center">
            <h1 className="font-serif text-3xl font-bold text-white">{t.auth.alreadyIn}</h1>
            <p className="mt-3 text-[15px] text-[#9aa8a3]">
              {t.auth.currentAccount} <strong className="text-white">{user.name}</strong>
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-[#3dbaa9] text-sm font-semibold text-[#0c1412] transition-colors hover:bg-[#5fd3c1]"
              >
                {t.auth.backHome}
              </button>
              <button
                type="button"
                onClick={logout}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[#25322e] bg-[#151f1c] text-sm font-semibold text-white transition-colors hover:border-[#9aa8a3]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t.nav.logout}
              </button>
            </div>
          </section>
        ) : (
          <section key={mode} className="animate-fade-in">
            <header className="mb-8">
              <h1 className="font-serif text-4xl font-bold leading-[1.15] text-white sm:text-[42px]">
                {isLogin ? t.auth.loginTitle : t.auth.registerTitle}
              </h1>
              <p className="mt-3 text-[15px] text-[#9aa8a3]">
                {isLogin ? t.auth.loginSub : t.auth.registerSub}
              </p>
            </header>

            {isLogin ? <LoginForm onSuccess={handleSuccess} /> : <RegisterForm onSuccess={handleSuccess} />}
          </section>
        )}
      </main>
    </div>
  );
}
