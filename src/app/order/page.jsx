import { redirect } from 'next/navigation';

// Legacy blank page — send people to their order tracking instead.
export default function OrderPage() {
  redirect('/dashboard/user/orders');
}
