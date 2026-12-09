'use client';

import { useSession } from '@/lib/auth-client';

// Shown wherever an admin hits a customer-only action.
export const ADMIN_NOTICE = 'Admin account diye customer order kora jay na.';

/** Role comes from better-auth session user (additionalField `role`). */
export function useRole() {
  const { data: session, isPending } = useSession();
  const user = session?.user as
    | (NonNullable<typeof session>['user'] & { role?: string })
    | undefined;
  return {
    user,
    role: user?.role ?? (user ? 'user' : undefined),
    isAdmin: user?.role === 'admin',
    isCustomer: !!user && user.role !== 'admin',
    isGuest: !user,
    isPending,
  };
}
