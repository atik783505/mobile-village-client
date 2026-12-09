// Map raw API / DB / auth errors to a short, human message.
// Never surface Prisma, SQL, stack traces or internal config to users.

const RAW_PATTERNS: { test: RegExp; message: string }[] = [
  {
    // Prisma / foreign-key / DB internals (e.g. deleting a product that has orders)
    test: /prisma|foreign key|constraint|invocation|p20\d\d|database|sql|relation|violates|unique constraint/i,
    message:
      'Ei product ti order-e ache, tai puropuri delete kora jabe na — archive kore shop theke hide kora hobe, order history thik thakbe. Abar try korun.',
  },
  {
    test: /unauthori[sz]ed|session|token|not authenticated|login required|please log ?in/i,
    message: 'Session shesh hoye geche. Abar login kore try korun.',
  },
  {
    test: /forbidden|admin account|only admin|not allowed|permission/i,
    message: 'Admin account diye customer order kora jay na.',
  },
  {
    test: /out of stock|insufficient stock|not enough stock|stock.*(0|zero|unavailable)/i,
    message: 'Dukkhito, ei product-ti ekhon stock-e nei.',
  },
  {
    test: /coupon/i,
    message: 'Coupon-ti valid noy ba meyad shesh. Code-ti check kore abar try korun.',
  },
  {
    test: /not found|404/i,
    message: 'Ja khujchen ta pawa jayni. Page-ti refresh kore abar try korun.',
  },
  {
    test: /already (exists|registered)|duplicate|email.*taken/i,
    message: 'Ei email diye agei account ache. Login korun ba onno email use korun.',
  },
  {
    test: /invalid (email|password|credentials)|wrong password|user not found/i,
    message: 'Email ba password bhul. Check kore abar try korun.',
  },
  {
    test: /fetch failed|network|econn|enotfound|timeout|next_public|is not defined|500|internal server/i,
    message: 'Server-e somossa hocche. Ektu pore abar try korun.',
  },
];

/**
 * Return a user-safe message. Short, plain server messages (validation,
 * order-transition, review rules…) pass through unchanged; anything that
 * looks internal is replaced with `fallback` or a mapped message.
 */
export function friendlyError(
  raw: unknown,
  fallback = 'Kichu ekta bhul hoyeche. Abar try korun.',
): string {
  const text =
    typeof raw === 'string'
      ? raw.trim()
      : raw instanceof Error
        ? raw.message.trim()
        : '';
  if (!text) return fallback;

  for (const { test, message } of RAW_PATTERNS) {
    if (test.test(text)) return message;
  }

  // Long / multi-line / code-looking text is almost certainly internal.
  if (text.length > 180 || text.includes('\n') || /[{}<>]|at\s+\w+\s*\(/.test(text)) {
    return fallback;
  }
  return text;
}
