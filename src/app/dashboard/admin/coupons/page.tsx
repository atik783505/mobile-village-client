import { getCouponsAction, CouponData } from '@/lib/actions/coupon';
import { unstable_noStore as noStore } from 'next/cache';
import CouponManager from './CouponManager';

export default async function CouponsPage() {
  noStore();
  const res = await getCouponsAction();
  const coupons: CouponData[] = res.success ? (res.data ?? []) : [];
  return <CouponManager initialCoupons={coupons} />;
}
