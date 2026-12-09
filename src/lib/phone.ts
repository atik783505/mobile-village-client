// Bangladeshi mobile numbers: 01[3-9]XXXXXXXX, optionally +880 / 880 prefixed.
export function isValidBdPhone(raw: string): boolean {
  const digits = raw.replace(/[\s-]/g, '');
  return /^(?:\+?880|0)1[3-9]\d{8}$/.test(digits);
}

export const BD_PHONE_ERROR =
  'Please enter a valid Bangladeshi mobile number (e.g. 01XXXXXXXXX).';
