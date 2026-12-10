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

export function verifyAdminCredentials(identifier, password) {
  const cleanLogin = identifier.trim().toLowerCase();
  const cleanPass = password.trim();
  return getAllValidAdminCreds().some(
    (c) => c.login.trim().toLowerCase() === cleanLogin && c.password.trim() === cleanPass,
  );
}

export function unlockAdminSession() {
  sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
}

export function isAdminUnlocked() {
  return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
}

export function clearAdminSession() {
  sessionStorage.removeItem(ADMIN_SESSION_KEY);
}
