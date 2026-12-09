// Only allow internal paths as post-auth destinations — never an
// absolute/protocol-relative URL supplied via ?callbackUrl= (open redirect).
export function sanitizeCallbackUrl(raw: string | null | undefined, fallback = '/'): string {
  if (!raw) return fallback;
  let value = raw.trim();
  try {
    value = decodeURIComponent(value);
  } catch {
    return fallback;
  }
  // Must be a single-slash internal path; reject //host, /\host, schemes,
  // backslashes and control characters.
  if (!value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return fallback;
  if (/[\s\\\u0000-\u001f]/.test(value)) return fallback;
  if (/^\/[a-z][a-z0-9+.-]*:/i.test(value)) return fallback;
  return value;
}
