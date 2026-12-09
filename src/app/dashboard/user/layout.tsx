import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { unstable_noStore as noStore } from 'next/cache';
import React from 'react';

// Customer-only area (overview, orders, wishlist, profile):
// admins belong in the admin dashboard, guests must sign in first.
// The mirror guard for /dashboard/admin/* lives in ../admin/layout.tsx.
export default async function UserDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  noStore();

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect('/signin?callbackUrl=/dashboard/user');
  }

  const user = session.user as typeof session.user & { role?: string };
  if (user.role === 'admin') {
    redirect('/dashboard');
  }

  return <>{children}</>;
}
