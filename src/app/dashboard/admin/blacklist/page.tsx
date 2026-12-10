import { getBlacklistAction, BlacklistEntry } from '@/lib/actions/blacklist';
import { unstable_noStore as noStore } from 'next/cache';
import BlacklistManager from './BlacklistManager';
export default async function BlacklistPage() {
  noStore();
  const res = await getBlacklistAction();
  const entries: BlacklistEntry[] = res.success ? (res.data ?? []) : [];
  return <BlacklistManager initialEntries={entries} />;
}
