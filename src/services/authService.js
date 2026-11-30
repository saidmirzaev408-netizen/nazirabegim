/**
 * MOCK authentication service (front-end only, for demo purposes).
 * Users are kept in localStorage and passwords are SHA-256 hashed in the browser.
 *
 * ⚠️ In production replace these functions with real API calls
 * (e.g. POST /api/auth/login) – never trust client-side auth.
 */
import { EMAIL_REGEX, onlyDigits } from '../utils/validation';

const USERS_KEY = 'nazirabegim_users';
const SESSION_KEY = 'nazirabegim_session';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function hashPassword(password) {
  const data = new TextEncoder().encode(password);
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const readUsers = () => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  } catch {
    return [];
  }
};
const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

// Public user object – never expose the password hash to the UI
const toPublicUser = ({ id, name, phone, email }) => ({ id, name, phone, email });

/** Save the session in localStorage ("remember me") or sessionStorage (until tab closes) */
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
  await delay(900); // simulate network latency
  const users = readUsers();
  const normalizedPhone = onlyDigits(phone);
  const normalizedEmail = email.trim().toLowerCase();

  if (users.some((u) => u.phone === normalizedPhone)) {
    throw new Error('Bu telefon raqam bilan hisob allaqachon mavjud.');
  }
  if (normalizedEmail && users.some((u) => u.email === normalizedEmail)) {
    throw new Error('Bu elektron pochta allaqachon roʻyxatdan oʻtgan.');
  }

  const user = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: name.trim(),
    phone: normalizedPhone,
    email: normalizedEmail,
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  writeUsers([...users, user]);

  const publicUser = toPublicUser(user);
  saveSession(publicUser, true);
  return publicUser;
}

export async function loginUser({ identifier, password, remember }) {
  await delay(800);
  const value = identifier.trim().toLowerCase();
  const isEmail = EMAIL_REGEX.test(value);
  const users = readUsers();

  const user = users.find((u) => (isEmail ? u.email === value : u.phone === onlyDigits(value)));
  const hash = await hashPassword(password);

  // Same message for both cases so attackers can't tell which accounts exist
  if (!user || user.passwordHash !== hash) {
    throw new Error('Telefon/pochta yoki parol notoʻgʻri.');
  }

  const publicUser = toPublicUser(user);
  saveSession(publicUser, remember);
  return publicUser;
}

