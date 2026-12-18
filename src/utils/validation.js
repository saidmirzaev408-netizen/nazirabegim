/* Validation helpers shared by the Login and Register forms (multi-language) */
import { VALIDATION_TEXT } from '../data/contentTranslations';
import { isAdminIdentifier } from './adminAuth';
import { isStaffIdentifier } from './staffAuth';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const onlyDigits = (value) => value.replace(/\D/g, '');

/** Does the input look like a phone number (no letters, no @)? */
export const looksLikePhone = (value) => value.trim() !== '' && /^[+\d\s()-]+$/.test(value.trim());

/**
 * Formats Uzbek numbers while typing: "998901234567" → "+998 90 123 45 67".
 * If the user starts with the local part (e.g. "90…") the 998 prefix is added.
 */
export function formatUzPhone(value) {
  let digits = onlyDigits(value);
  if (!digits) return '';
  if (digits.length <= 3 && '998'.startsWith(digits)) return `+${digits}`;
  if (!digits.startsWith('998')) digits = `998${digits}`;
  digits = digits.slice(0, 12);

  const parts = [digits.slice(3, 5), digits.slice(5, 8), digits.slice(8, 10), digits.slice(10, 12)].filter(Boolean);
  return ['+998', ...parts].join(' ');
}

export const isValidUzPhone = (value) => {
  const digits = onlyDigits(value);
  return digits.length === 12 && digits.startsWith('998');
};

/** Password strength score 0–4 used by the strength meter */
export function passwordScore(password) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

export function validateLogin({ identifier, password }, lang = 'uz') {
  const v = VALIDATION_TEXT[lang] ?? VALIDATION_TEXT.en;
  const errors = {};
  const id = identifier.trim();

  if (!id) errors.identifier = v.idReq;
  else if (!isAdminIdentifier(id) && !isStaffIdentifier(id) && (looksLikePhone(id) ? !isValidUzPhone(id) : !EMAIL_REGEX.test(id)))
    errors.identifier = v.idInvalid;

  if (!password) errors.password = v.passReq;

  return errors;
}

export function validateRegister({ name, phone, email, password, confirmPassword, terms }, lang = 'uz') {
  const v = VALIDATION_TEXT[lang] ?? VALIDATION_TEXT.en;
  const errors = {};

  const trimmedName = name.trim();
  if (!trimmedName) errors.name = v.nameReq;
  else if (trimmedName.length < 2) errors.name = v.nameShort;
  else if (!/^[\p{L}\s'ʻʼ.-]+$/u.test(trimmedName)) errors.name = v.nameLetters;

  if (!phone.trim()) errors.phone = v.phoneReq;
  else if (!isValidUzPhone(phone)) errors.phone = v.phoneInvalid;

  if (email.trim() && !EMAIL_REGEX.test(email.trim())) errors.email = v.emailInvalid;

  if (!password) errors.password = v.passNew;
  else if (password.length < 8) errors.password = v.passMin;
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) errors.password = v.passMix;

  if (!confirmPassword) errors.confirmPassword = v.confirmReq;
  else if (confirmPassword !== password) errors.confirmPassword = v.confirmMismatch;

  if (!terms) errors.terms = v.termsReq;

  return errors;
}
