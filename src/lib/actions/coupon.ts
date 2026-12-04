'use server';

import { revalidatePath } from 'next/cache';
import { serverFetch, serverMutation } from '../core/server';
import { ActionResponse } from '@/types';

export interface CouponData {
  id: string;
  code: string;
  discountPct: number;
  minOrderAmt: number;
  expiresAt: string | null;
  isActive: boolean;
  usageLimit: number | null;
  usedCount: number;
  createdAt: string;
}

export const getCouponsAction = async (): Promise<ActionResponse<CouponData[]>> => {
  try {
    const res = await serverFetch('/api/coupons');
    return { success: true, data: res.data, count: res.count };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed' };
  }
};

export const createCouponAction = async (payload: Omit<CouponData, 'id' | 'usedCount' | 'createdAt'>): Promise<ActionResponse> => {
  try {
    const res = await serverMutation('/api/coupons', payload, 'POST');
    revalidatePath('/dashboard/admin/coupons');
    return { success: true, data: res.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed' };
  }
};

export const updateCouponAction = async (id: string, payload: Partial<CouponData>): Promise<ActionResponse> => {
  try {
    const res = await serverMutation(`/api/coupons/${id}`, payload, 'PATCH');
    revalidatePath('/dashboard/admin/coupons');
    return { success: true, data: res.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed' };
  }
};

export const deleteCouponAction = async (id: string): Promise<ActionResponse> => {
  try {
    const res = await serverMutation(`/api/coupons/${id}`, undefined, 'DELETE');
    revalidatePath('/dashboard/admin/coupons');
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed' };
  }
};
