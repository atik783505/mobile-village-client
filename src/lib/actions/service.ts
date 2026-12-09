'use server';

import { revalidatePath } from 'next/cache';
import { serverFetch, serverMutation } from '../core/server';
import type { ActionResponse, RepairBooking, TradeInRequest } from '@/types';

// Repair / trade-in go through server actions so a signed-in customer sends
// BOTH x-user-id and x-session-token (see lib/core/server.ts) and the booking
// is linked to their account. Guests send no auth headers (optionalAuth).

interface RepairInput {
  name: string;
  phone: string;
  phoneModel: string;
  problemType: string;
  description?: string;
  preferredDate: string;
}

interface TradeInInput {
  name: string;
  phone: string;
  oldModel: string;
  condition: string;
  expectedPrice: number;
}

async function run<T>(fn: () => Promise<{ data: T; message?: string; count?: number }>): Promise<ActionResponse<T>> {
  try {
    const res = await fn();
    return { success: true, data: res.data, message: res.message, count: res.count };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Something went wrong' };
  }
}

export const createRepairAction = async (input: RepairInput): Promise<ActionResponse<RepairBooking>> =>
  run(async () => {
    const res = await serverMutation('/api/repairs', input, 'POST');
    revalidatePath('/dashboard/user/repairs');
    revalidatePath('/dashboard/admin/repairs');
    return res;
  });

export const createTradeInAction = async (input: TradeInInput): Promise<ActionResponse<TradeInRequest>> =>
  run(async () => {
    const res = await serverMutation('/api/trade-ins', input, 'POST');
    revalidatePath('/dashboard/user/trade-ins');
    revalidatePath('/dashboard/admin/trade-ins');
    return res;
  });

export const getMyRepairsAction = async (): Promise<ActionResponse<RepairBooking[]>> =>
  run(() => serverFetch('/api/repairs/my'));

export const getMyTradeInsAction = async (): Promise<ActionResponse<TradeInRequest[]>> =>
  run(() => serverFetch('/api/trade-ins/my'));

export const getAllRepairsAdminAction = async (): Promise<ActionResponse<RepairBooking[]>> =>
  run(() => serverFetch('/api/repairs/admin/all'));

export const getAllTradeInsAdminAction = async (): Promise<ActionResponse<TradeInRequest[]>> =>
  run(() => serverFetch('/api/trade-ins/admin/all'));

export const updateRepairStatusAction = async (id: string, status: string): Promise<ActionResponse<RepairBooking>> =>
  run(async () => {
    const res = await serverMutation(`/api/repairs/admin/${id}`, { status }, 'PATCH');
    revalidatePath('/dashboard/admin/repairs');
    revalidatePath('/dashboard/user/repairs');
    return res;
  });

export const updateTradeInStatusAction = async (id: string, status: string): Promise<ActionResponse<TradeInRequest>> =>
  run(async () => {
    const res = await serverMutation(`/api/trade-ins/admin/${id}`, { status }, 'PATCH');
    revalidatePath('/dashboard/admin/trade-ins');
    revalidatePath('/dashboard/user/trade-ins');
    return res;
  });
