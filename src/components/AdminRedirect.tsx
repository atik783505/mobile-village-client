'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRole, ADMIN_NOTICE } from '@/lib/role-client';
import Spinner from '@/components/ui/Spinner';

/**
 * Customer-only page guard: guests and customers pass through unchanged;
 * admins see the notice and are sent to the admin dashboard.
 * Render `<AdminRedirect>{children}</AdminRedirect>` or use the hook form
 * via `useAdminRedirect()` when the page already handles its own layout.
 */
export function useAdminRedirect(): { blocked: boolean; checking: boolean } {
  const { isAdmin, isPending } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && isAdmin) router.replace('/dashboard');
  }, [isAdmin, isPending, router]);

  return { blocked: isAdmin, checking: isPending };
}

export function AdminNoticeCard() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
        <p className="mb-2 text-sm font-semibold text-gray-700">Admin Account</p>
        <p className="mb-6 text-sm text-gray-500">{ADMIN_NOTICE}</p>
        <Link
          href="/dashboard"
          className="inline-flex rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Go to Admin Dashboard
        </Link>
      </div>
    </div>
  );
}

export default function AdminRedirect({ children }: { children: React.ReactNode }) {
  const { blocked, checking } = useAdminRedirect();
  if (checking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" color="emerald" />
      </div>
    );
  }
  if (blocked) return <AdminNoticeCard />;
  return <>{children}</>;
}
