// Bangladeshi mobile: exactly 11 digits 01[3-9]XXXXXXXX, optionally
// prefixed with +88 / 88 (normalised to the 11-digit local form).
// Anything else (wrong length, foreign code, 010/011/012 prefix,
// landline, letters) is rejected.
export function normalizeBdPhone(raw: string): string | null {
  const digits = raw.replace(/[\s\-()]/g, '');
  const local = digits.startsWith('+880') ? `0${digits.slice(4)}`
    : digits.startsWith('880') ? `0${digits.slice(3)}` : digits;
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}
export function isValidBdPhone(raw: string): boolean {
  return normalizeBdPhone(raw) !== null;
}
export const BD_PHONE_ERROR =
  'Sothik Bangladeshi mobile number din — 11 digit, 01 diye shuru (jemon 01712345678).';
