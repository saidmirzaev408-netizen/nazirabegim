import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Lock, LogOut, ShieldCheck } from 'lucide-react';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import AuthInput from '../components/auth/AuthInput';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import { BrandIcon } from '../components/ui/Logo';
import { Link, navigate } from '../router';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const ADMIN_SESSION_KEY = 'nazirabegim_admin_ok';
const ADMIN_CREDS_KEY = 'nazirabegim_admin_creds';

function getAdminCreds() {
  try {
    const raw = localStorage.getItem(ADMIN_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.login && parsed?.password) return parsed;
    }
  } catch {
    // ignore
  }
  return { login: 'admin', password: '1234' };
}

const ADMIN_TAB_UI = {
  uz: {
    tab: 'Admin',
    title: 'Admin Kirish',
    sub: 'Boshqaruv paneli, kassa va atchotlarga kirish.',
    loginLabel: 'Admin login',
    loginPh: 'admin',
    passLabel: 'Admin parol yoki PIN',
    passPh: '1234',
    btn: 'Admin Panelga kirish',
    err: 'Admin login yoki parol notoʻgʻri.',
    changeToggle: 'Yangi login va parol oʻrnatish',
    backLogin: 'Kirishga qaytish',
    changeTitle: 'Admin login va parolini oʻzgartirish',
    currPass: 'Hozirgi parol (standart: 1234)',
    newLogin: 'Yangi admin login',
    newLoginPh: 'masalan, said',
    newPass: 'Yangi admin parol',
    newPassPh: 'masalan, 1124',
    saveBtn: 'Saqlash',
    errCurr: 'Hozirgi parol notoʻgʻri.',
    errEmpty: 'Yangi login va parolni (kamida 3 ta belgi) kiriting.',
    savedMsg: 'Yangi admin login va parol saqlandi! Endi yangi maʼlumotlar bilan kiring.',
  },
  ru: {
    tab: 'Админ',
    title: 'Вход для админа',
    sub: 'Доступ к кассе, дневным отчётам и управлению.',
    loginLabel: 'Логин админа',
    loginPh: 'admin',
    passLabel: 'Пароль или PIN',
    passPh: '1234',
    btn: 'Войти в Админ-панель',
    err: 'Неверный логин или пароль админа.',
    changeToggle: 'Задать новый логин и пароль',
    backLogin: 'Назад ко входу',
    changeTitle: 'Смена логина и пароля админа',
    currPass: 'Текущий пароль (по умолчанию: 1234)',
    newLogin: 'Новый логин админа',
    newLoginPh: 'например, said',
    newPass: 'Новый пароль админа',
    newPassPh: 'например, 1124',
    saveBtn: 'Сохранить',
    errCurr: 'Текущий пароль неверный.',
    errEmpty: 'Введите новый логин и пароль (минимум 3 символа).',
    savedMsg: 'Новый логин и пароль админа сохранены! Теперь войдите с новыми данными.',
  },
  en: {
    tab: 'Admin',
    title: 'Admin Sign In',
    sub: 'Access Kassa, daily reports and restaurant management.',
    loginLabel: 'Admin login',
    loginPh: 'admin',
    passLabel: 'Admin password or PIN',
    passPh: '1234',
    btn: 'Enter Admin Panel',
    err: 'Invalid admin login or password.',
    changeToggle: 'Set new login & password',
    backLogin: 'Back to sign in',
    changeTitle: 'Update Admin Credentials',
    currPass: 'Current password (default: 1234)',
    newLogin: 'New admin login',
    newLoginPh: 'e.g. said',
    newPass: 'New admin password',
    newPassPh: 'e.g. 1124',
    saveBtn: 'Save Credentials',
    errCurr: 'Current password is incorrect.',
    errEmpty: 'Please enter a new login and password (at least 3 characters).',
    savedMsg: 'New admin login & password saved! You can sign in now.',
  },
};

export default function AuthPage({ mode = 'login' }) {
  const { user, logout } = useAuth();
  const { lang, t } = useLanguage();
  const adminUi = ADMIN_TAB_UI[lang] ?? ADMIN_TAB_UI.en;

  const [tab, setTab] = useState(mode); // 'login' | 'register' | 'admin'
  const [justAuthed, setJustAuthed] = useState(null);

  // Admin sign-in state
  const [adminLogin, setAdminLogin] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [adminErr, setAdminErr] = useState('');
  const [adminSuccess, setAdminSuccess] = useState('');

  // Change admin credentials state
  const [changingCreds, setChangingCreds] = useState(false);
  const [currPass, setCurrPass] = useState('');
  const [newLogin, setNewLogin] = useState('');
  const [newPass, setNewPass] = useState('');

  useEffect(() => {
    setTab(mode);
    setJustAuthed(null);
  }, [mode]);

  const handleSuccess = (authedUser) => {
    setJustAuthed({
      user: authedUser,
      message: tab === 'login' ? t.auth.loginSuccess : t.auth.registerSuccess,
    });
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    const creds = getAdminCreds();
    const loginClean = adminLogin.trim().toLowerCase();
    const passClean = adminPass.trim();

    if (loginClean === creds.login.toLowerCase() && passClean === creds.password) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      setAdminErr('');
      navigate('/admin');
    } else {
      setAdminErr(adminUi.err);
    }
  };

  const handleSaveNewCreds = (e) => {
    e.preventDefault();
    const creds = getAdminCreds();
    if (currPass.trim() !== creds.password) {
      setAdminErr(adminUi.errCurr);
      return;
    }
    if (newLogin.trim().length < 2 || newPass.trim().length < 3) {
      setAdminErr(adminUi.errEmpty);
      return;
    }
    const updated = { login: newLogin.trim(), password: newPass.trim() };
    try {
      localStorage.setItem(ADMIN_CREDS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setAdminLogin(updated.login);
    setAdminPass('');
    setCurrPass('');
    setNewLogin('');
    setNewPass('');
    setAdminErr('');
    setAdminSuccess(adminUi.savedMsg);
    setChangingCreds(false);
  };

  const isLogin = tab === 'login';
  const isRegister = tab === 'register';
  const isAdmin = tab === 'admin';

  return (
    <div className="auth-dark relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#0c1412] px-4 py-10 text-white sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#3dbaa9]/10 blur-3xl"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-suzani-light opacity-30" />

      <main className="relative mx-auto w-full max-w-[460px]">
        {/* Top bar */}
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

        {/* 3-Tab Segmented Switcher */}
        <div
          role="tablist"
          aria-label={`${t.auth.loginTab} / ${t.auth.registerTab} / ${adminUi.tab}`}
          className="mb-9 grid grid-cols-3 rounded-2xl bg-[#2a3833] p-1"
        >
          <Link
            to="/login"
            onClick={() => setTab('login')}
            role="tab"
            aria-selected={isLogin}
            className={`flex h-12 items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9] ${
              isLogin
                ? 'border-2 border-[#f59e0b] bg-[#111b18] text-white shadow-sm'
                : 'text-[#9aa8a3] hover:text-white'
            }`}
          >
            {t.auth.loginTab}
          </Link>

          <Link
            to="/register"
            onClick={() => setTab('register')}
            role="tab"
            aria-selected={isRegister}
            className={`flex h-12 items-center justify-center rounded-xl text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3dbaa9] ${
              isRegister
                ? 'border-2 border-[#f59e0b] bg-[#111b18] text-white shadow-sm'
                : 'text-[#9aa8a3] hover:text-white'
            }`}
          >
            {t.auth.registerTab}
          </Link>

          <button
            type="button"
            onClick={() => {
              setTab('admin');
              setAdminErr('');
              setAdminSuccess('');
            }}
            role="tab"
            aria-selected={isAdmin}
            className={`flex h-12 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] ${
              isAdmin
                ? 'border-2 border-[#f59e0b] bg-[#111b18] text-[#f59e0b] shadow-sm'
                : 'text-[#9aa8a3] hover:text-white'
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            {adminUi.tab}
          </button>
        </div>

        {isAdmin ? (
          <section key={changingCreds ? 'admin-change' : 'admin-login'} className="animate-fade-in">
            <header className="mb-7">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-3 py-1 text-xs font-semibold text-[#f59e0b]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Nazirabegim Admin
              </span>
              <h1 className="font-serif text-3xl font-bold leading-[1.15] text-white sm:text-4xl">
                {changingCreds ? adminUi.changeTitle : adminUi.title}
              </h1>
              <p className="mt-2.5 text-[15px] text-[#9aa8a3]">{adminUi.sub}</p>
            </header>

            {adminErr && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {adminErr}
              </div>
            )}

            {adminSuccess && !changingCreds && (
              <div
                role="status"
                className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-4 text-sm text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {adminSuccess}
              </div>
            )}

            {changingCreds ? (
              <form onSubmit={handleSaveNewCreds} className="space-y-5">
                <AuthInput
                  id="admin-curr-pass"
                  name="currPass"
                  type="password"
                  label={adminUi.currPass}
                  placeholder="1234"
                  value={currPass}
                  onChange={(e) => {
                    setCurrPass(e.target.value);
                    setAdminErr('');
                  }}
                />
                <AuthInput
                  id="admin-new-login"
                  name="newLogin"
                  label={adminUi.newLogin}
                  placeholder={adminUi.newLoginPh}
                  value={newLogin}
                  onChange={(e) => {
                    setNewLogin(e.target.value);
                    setAdminErr('');
                  }}
                />
                <AuthInput
                  id="admin-new-pass"
                  name="newPass"
                  type="password"
                  label={adminUi.newPass}
                  placeholder={adminUi.newPassPh}
                  value={newPass}
                  onChange={(e) => {
                    setNewPass(e.target.value);
                    setAdminErr('');
                  }}
                />

                <button
                  type="submit"
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#3dbaa9] text-base font-semibold text-[#0c1412] transition-all duration-200 hover:bg-[#5fd3c1]"
                >
                  <KeyRound className="h-5 w-5" aria-hidden="true" />
                  {adminUi.saveBtn}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setChangingCreds(false);
                    setAdminErr('');
                  }}
                  className="block w-full text-center text-sm font-medium text-[#9aa8a3] underline underline-offset-4 hover:text-white"
                >
                  {adminUi.backLogin}
                </button>
              </form>
            ) : (
              <form onSubmit={handleAdminSubmit} className="space-y-6">
                <AuthInput
                  id="admin-login"
                  name="adminLogin"
                  label={adminUi.loginLabel}
                  placeholder={adminUi.loginPh}
                  autoComplete="username"
                  value={adminLogin}
                  onChange={(e) => {
                    setAdminLogin(e.target.value);
                    setAdminErr('');
                  }}
                />

                <AuthInput
                  id="admin-pass"
                  name="adminPass"
                  type="password"
                  label={adminUi.passLabel}
                  placeholder={adminUi.passPh}
                  autoComplete="current-password"
                  value={adminPass}
                  onChange={(e) => {
                    setAdminPass(e.target.value);
                    setAdminErr('');
                  }}
                />

                <button
                  type="submit"
                  className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d97706] to-[#f59e0b] text-base font-semibold text-white shadow-lg shadow-[#d97706]/25 transition-all duration-200 hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1412] active:scale-[0.99]"
                >
                  <Lock className="h-5 w-5" aria-hidden="true" />
                  {adminUi.btn}
                </button>

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setChangingCreds(true);
                      setAdminErr('');
                      setAdminSuccess('');
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3dbaa9] underline decoration-1 underline-offset-4 transition-colors hover:text-[#5fd3c1]"
                  >
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    {adminUi.changeToggle}
                  </button>
                </div>
              </form>
            )}
          </section>
        ) : justAuthed ? (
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
          <section key={tab} className="animate-fade-in">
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
