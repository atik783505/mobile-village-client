'use server';

import { serverFetch } from '../core/server';
import { ActionResponse } from '@/types';

export interface ReportData {
  revenueByDay: Record<string, number>;
  bestSellers: { id: string; name: string; images: string[]; price: number; discountPrice: number | null; qtySold: number }[];
  lowStock: { id: string; name: string; stock: number }[];
  outOfStock: { id: string; name: string; stock: number }[];
  totalRevenue: number;
  orderCount: number;
}

export const getReportAction = async (): Promise<ActionResponse<ReportData>> => {
  try {
    const res = await serverFetch('/api/orders/admin/reports');
    return { success: true, data: res.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed to fetch report' };
  }
};
