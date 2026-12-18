/**
 * Staff authentication & session helper for the dedicated /staff panel.
 * Default credentials (works on /login and /staff):
 *   login: "ishchi" (or "staff" / "сотрудник")
 *   password: "ishchi123" (or "staff123" / "1111")
 */
export const STAFF_SESSION_KEY = 'nazirabegim_staff_ok';
export const STAFF_PROFILE_KEY = 'nazirabegim_staff_profile';

const STAFF_LOGINS = ['ishchi', 'staff', 'xodim', 'сотрудник', 'официант'];
const STAFF_PASSWORDS = ['ishchi123', 'staff123', '1111'];

function normalize(val) {
  return String(val || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

export function isStaffIdentifier(identifier) {
  const clean = normalize(identifier);
  return STAFF_LOGINS.includes(clean);
}

export function verifyStaffCredentials(identifier, password) {
  const cleanLogin = normalize(identifier);
  const cleanPass = normalize(password);
  return STAFF_LOGINS.includes(cleanLogin) && STAFF_PASSWORDS.includes(cleanPass);
}

export function verifyStaffPin(password) {
  return STAFF_PASSWORDS.includes(normalize(password));
}

let memoryStaffUnlocked = false;
let memoryStaffId = null;

export function unlockStaffSession(staffId = null) {
  memoryStaffUnlocked = true;
  if (staffId !== null) memoryStaffId = String(staffId);
  try {
    sessionStorage.setItem(STAFF_SESSION_KEY, '1');
    if (staffId !== null) sessionStorage.setItem(STAFF_PROFILE_KEY, String(staffId));
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(STAFF_SESSION_KEY, '1');
    if (staffId !== null) localStorage.setItem(STAFF_PROFILE_KEY, String(staffId));
  } catch {
    // ignore
  }
  try {
    document.cookie = `${STAFF_SESSION_KEY}=1; path=/; max-age=604800; SameSite=Lax`;
  } catch {
    // ignore
  }
}

export function isStaffUnlocked() {
  if (memoryStaffUnlocked) return true;
  try {
    if (sessionStorage.getItem(STAFF_SESSION_KEY) === '1') return true;
  } catch {
    // ignore
  }
  try {
    if (localStorage.getItem(STAFF_SESSION_KEY) === '1') return true;
  } catch {
    // ignore
  }
  try {
    if (typeof document !== 'undefined' && document.cookie.includes(`${STAFF_SESSION_KEY}=1`)) {
      return true;
    }
  } catch {
    // ignore
  }
  return false;
}

export function getSavedStaffId() {
  if (memoryStaffId) return memoryStaffId;
  try {
    return sessionStorage.getItem(STAFF_PROFILE_KEY) || localStorage.getItem(STAFF_PROFILE_KEY) || '';
  } catch {
    return '';
  }
}

export function clearStaffSession() {
  memoryStaffUnlocked = false;
  memoryStaffId = null;
  try {
    sessionStorage.removeItem(STAFF_SESSION_KEY);
    sessionStorage.removeItem(STAFF_PROFILE_KEY);
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(STAFF_SESSION_KEY);
    localStorage.removeItem(STAFF_PROFILE_KEY);
  } catch {
    // ignore
  }
  try {
    document.cookie = `${STAFF_SESSION_KEY}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // ignore
  }
}

