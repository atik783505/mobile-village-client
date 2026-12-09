import ServiceAdminClient from '@/components/dashboard/ServiceAdminClient';
import { unstable_noStore as noStore } from 'next/cache';

export default function AdminRepairsPage() {
  noStore();
  return <ServiceAdminClient kind="repairs" />;
}
