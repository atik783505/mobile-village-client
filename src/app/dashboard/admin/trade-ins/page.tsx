import ServiceAdminClient from '@/components/dashboard/ServiceAdminClient';
import { unstable_noStore as noStore } from 'next/cache';

export default function AdminTradeInsPage() {
  noStore();
  return <ServiceAdminClient kind="trade-ins" />;
}
