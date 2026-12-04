/**
 * Authentication service with Supabase sync + localStorage fallback.
 * Works both on localhost/HTTPS and over local Wi-Fi HTTP (safe hash fallback).
 */
import { EMAIL_REGEX, onlyDigits } from '../utils/validation';
import { supabaseInsert, supabaseSelect } from '../lib/supabase';

const USERS_KEY = 'nazirabegim_users';
const SESSION_KEY = 'nazirabegim_session';

const MESSAGES = {
  uz: {
    phoneExists: 'Bu telefon raqam bilan hisob allaqachon mavjud.',
    emailExists: 'Bu elektron pochta allaqachon roʻyxatdan oʻtgan.',
    notFound: 'Bu telefon yoki pochta bilan hisob topilmadi. Avval "Roʻyxatdan oʻtish" boʻlimidan hisob yarating.',
    wrongPass: 'Parol notoʻgʻri. Qayta urinib koʻring.',
  },
  ru: {
    phoneExists: 'Аккаунт с этим номером телефона уже существует.',
    emailExists: 'Эта эл. почта уже зарегистрирована.',
    notFound: 'Аккаунт с этим телефоном или почтой не найден. Сначала зарегистрируйтесь во вкладке «Регистрация».',
    wrongPass: 'Неверный пароль. Попробуйте ещё раз.',
  },
  en: {
    phoneExists: 'An account with this phone number already exists.',
    emailExists: 'This email is already registered.',
    notFound: 'No account found with this phone or email. Please register first.',
    wrongPass: 'Incorrect password. Please try again.',
  },
};

const getMsg = () => {
  const lang = (typeof document !== 'undefined' && document.documentElement.lang) || 'uz';
  return MESSAGES[lang] ?? MESSAGES.en;
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Works even on non-HTTPS local Wi-Fi (http://192.168.x.x) where crypto.subtle is undefined */
async function hashPassword(password) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const data = new TextEncoder().encode(password);
      const buffer = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // fall through to JS hash
    }
  }
  let h = 2166136261;
  for (let i = 0; i < password.length; i++) {
    h ^= password.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
};
const writeUsers = (users) => {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore
  }
};

const toPublicUser = ({ id, name, phone, email }) => ({ id, name, phone, email });

function saveSession(user, remember) {
  clearSession();
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function registerUser({ name, phone, email, password }) {
  await delay(400);
  const msg = getMsg();
  const users = readUsers();
  const normalizedPhone = onlyDigits(phone);
  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((u) => u.phone === normalizedPhone)) {
    throw new Error(msg.phoneExists);
  }
  if (normalizedEmail && users.some((u) => u.email === normalizedEmail)) {
    throw new Error(msg.emailExists);
  }

  const passwordHash = await hashPassword(password);
  const user = {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: name.trim(),
    phone: normalizedPhone,
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  writeUsers([...users, user]);

  // Also sync to Supabase `app_users` table (non-blocking if table not yet created)
  supabaseInsert('app_users', {
    name: user.name,
    phone: user.phone,
    email: user.email || null,
    password_hash: passwordHash,
  });

  const publicUser = toPublicUser(user);
  saveSession(publicUser, true);
  return publicUser;
}

export async function loginUser({ identifier, password, remember }) {
  await delay(400);
  const msg = getMsg();
  const value = identifier.trim().toLowerCase();
  const isEmail = EMAIL_REGEX.test(value);
  const normalizedPhone = onlyDigits(value);
  const users = readUsers();

  // 1. Check localStorage first
  let user = users.find((u) => (isEmail ? u.email === value : u.phone === normalizedPhone));

  // 2. If not in localStorage, check Supabase `app_users`
  if (!user) {
    const filter = isEmail
      ? `email=eq.${encodeURIComponent(value)}&select=*`
      : `phone=eq.${encodeURIComponent(normalizedPhone)}&select=*`;
    const { data } = await supabaseSelect('app_users', filter);
    if (Array.isArray(data) && data.length > 0) {
      const row = data[0];
      user = {
        id: String(row.id),
        name: row.name,
        phone: row.phone,
        email: row.email || '',
        passwordHash: row.password_hash,
      };
      // Cache locally for fast future logins
      writeUsers([...users, user]);
    }
  }

  if (!user) {
    throw new Error(msg.notFound);
  }

  const hash = await hashPassword(password);
  if (user.passwordHash !== hash) {
    throw new Error(msg.wrongPass);
  }

  const publicUser = toPublicUser(user);
  saveSession(publicUser, remember);
  return publicUser;
}
