import { getCouponsAction, getCouponBannersAction, CouponData, CouponBannerData } from '@/lib/actions/coupon';
import { unstable_noStore as noStore } from 'next/cache';
import CouponManager from './CouponManager';

export default async function CouponsPage() {
  noStore();
  const [res, bannerRes] = await Promise.all([getCouponsAction(), getCouponBannersAction()]);
  const coupons: CouponData[] = res.success ? (res.data ?? []) : [];
  const banners: CouponBannerData[] = bannerRes.success ? (bannerRes.data ?? []) : [];
  return <CouponManager initialCoupons={coupons} initialBanners={banners} />;
}
