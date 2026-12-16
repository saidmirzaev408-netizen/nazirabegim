/**
 * Single source of truth for Admin credentials & session.
 * Default credentials: login = "admin", password = "admin123".
 * Accepts Latin/Cyrillic mobile keyboard variants ("admin", "админ", "admin@nazirabegim.uz"),
 * ignores accidental spaces/capitalization, and persists session across memory, storage, and cookie.
 */
export const ADMIN_SESSION_KEY = 'nazirabegim_admin_ok';
export const ADMIN_CREDS_KEY = 'nazirabegim_admin_creds_v2';
const LEGACY_CREDS_KEY = 'nazirabegim_admin_creds';

export const DEFAULT_ADMIN_CREDS = {
  login: 'admin',
  password: 'admin123',
};

const ADMIN_ALIASES = ['admin', 'админ', 'admin@nazirabegim.uz'];

function normalizeLogin(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

function normalizePass(val) {
  return String(val || '')
    .trim()
    .replace(/\s+/g, '');
}

export function getSavedAdminCreds() {
  try {
    const raw = localStorage.getItem(ADMIN_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.login && parsed?.password) {
        return { login: String(parsed.login), password: String(parsed.password) };
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function getActiveAdminCreds() {
  return getSavedAdminCreds() || DEFAULT_ADMIN_CREDS;
}

export function saveAdminCreds(login, password) {
  const next = {
    login: String(login || '').trim(),
    password: String(password || '').trim(),
  };
  if (!next.login || !next.password) return false;
  try {
    localStorage.setItem(ADMIN_CREDS_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

function getAllValidAdminCreds() {
  const custom = getSavedAdminCreds();
  if (custom) {
    return [custom];
  }

  const list = [
    DEFAULT_ADMIN_CREDS,
    { login: 'admin', password: '1234' },
    { login: 'админ', password: 'admin123' },
    { login: 'админ', password: 'админ123' },
    { login: 'админ', password: '1234' },
    { login: 'admin@nazirabegim.uz', password: 'admin123' },
  ];

  try {
    const raw = localStorage.getItem(LEGACY_CREDS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.login && parsed?.password) {
        list.push({ login: String(parsed.login), password: String(parsed.password) });
      }
    }
  } catch {
    // ignore
  }
  return list;
}

export function isAdminIdentifier(identifier) {
  const clean = normalizeLogin(identifier);
  if (!clean) return false;
  const custom = getSavedAdminCreds();
  if (custom) return normalizeLogin(custom.login) === clean;
  if (ADMIN_ALIASES.includes(clean)) return true;
  return getAllValidAdminCreds().some((c) => normalizeLogin(c.login) === clean);
}

let memoryUnlocked = false;

export function verifyAdminCredentials(identifier, password) {
  const cleanLogin = normalizeLogin(identifier);
  const cleanPass = normalizePass(password);
  const cleanPassLower = cleanPass.toLowerCase();

  return getAllValidAdminCreds().some((c) => {
    const validLogin = normalizeLogin(c.login) === cleanLogin;
    if (!validLogin) return false;
    const savedPass = normalizePass(c.password);
    return savedPass === cleanPass || savedPass.toLowerCase() === cleanPassLower;
  });
}

export function unlockAdminSession() {
  memoryUnlocked = true;
  try {
    sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, '1');
  } catch {
    // ignore
  }
  try {
    document.cookie = `${ADMIN_SESSION_KEY}=1; path=/; max-age=604800; SameSite=Lax`;
  } catch {
    // ignore
  }
}

export function isAdminUnlocked() {
  if (memoryUnlocked) return true;
  try {
    if (sessionStorage.getItem(ADMIN_SESSION_KEY) === '1') return true;
  } catch {
    // ignore
  }
  try {
    if (localStorage.getItem(ADMIN_SESSION_KEY) === '1') return true;
  } catch {
    // ignore
  }
  try {
    if (typeof document !== 'undefined' && document.cookie.includes(`${ADMIN_SESSION_KEY}=1`)) {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function clearAdminSession() {
  memoryUnlocked = false;
  try {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
  try {
    document.cookie = `${ADMIN_SESSION_KEY}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // ignore
  }
}
