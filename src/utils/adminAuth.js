/**
 * Single source of truth for Admin credentials & session.
 * Default credentials: login = "admin", password = "admin123".
 * Also accepts legacy default ("admin" / "1234") and any previously saved custom admin credentials.
 */
export const ADMIN_SESSION_KEY = 'nazirabegim_admin_ok';
export const ADMIN_CREDS_KEY = 'nazirabegim_admin_creds_v2';
const LEGACY_CREDS_KEY = 'nazirabegim_admin_creds';

export const DEFAULT_ADMIN_CREDS = {
  login: 'admin',
  password: 'admin123',
};

function getAllValidAdminCreds() {
  const list = [
    DEFAULT_ADMIN_CREDS,
    { login: 'admin', password: '1234' },
  ];

  for (const key of [ADMIN_CREDS_KEY, LEGACY_CREDS_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.login && parsed?.password) {
          list.push({ login: String(parsed.login), password: String(parsed.password) });
        }
      }
    } catch {
      // ignore
    }
  }
  return list;
}

export function isAdminIdentifier(identifier) {
  const clean = identifier.trim().toLowerCase();
  if (!clean) return false;
  return getAllValidAdminCreds().some((c) => c.login.trim().toLowerCase() === clean);
}

let memoryUnlocked = false;

export function verifyAdminCredentials(identifier, password) {
  const cleanLogin = String(identifier || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();
  const cleanPassLower = cleanPass.toLowerCase();
  return getAllValidAdminCreds().some((c) => {
    const validLogin = c.login.trim().toLowerCase() === cleanLogin;
    if (!validLogin) return false;
    const savedPass = c.password.trim();
    // Accept exact match, plus case-insensitive match for default passwords (helps when mobile keyboards auto-capitalize "Admin123")
    return savedPass === cleanPass || savedPass.toLowerCase() === cleanPassLower;
  });
}

export function unlockAdminSession() {
  memoryUnlocked = true;
  try {
    sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
  } catch {
    // ignore (e.g. Safari private mode / in-app WebView)
  }
  try {
    localStorage.setItem(ADMIN_SESSION_KEY, '1');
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
}
