'use server';
import { revalidatePath } from 'next/cache';
import { serverFetch, serverMutation } from '../core/server';
import { ActionResponse } from '@/types';
export interface BlacklistEntry { id: string; phone: string; reason: string | null; createdBy: string | null; createdAt: string; }
export const getBlacklistAction = async (): Promise<ActionResponse<BlacklistEntry[]>> => {
  try { const res = await serverFetch('/api/blacklist'); return { success: true, data: res.data, count: res.count }; }
  catch (e) { return { success: false, message: e instanceof Error ? e.message : 'Failed' }; }
};
export const addBlacklistAction = async (phone: string, reason: string): Promise<ActionResponse> => {
  try { const res = await serverMutation('/api/blacklist', { phone, reason }, 'POST'); revalidatePath('/dashboard/admin/blacklist'); return { success: true, data: res.data, message: res.message }; }
  catch (e) { return { success: false, message: e instanceof Error ? e.message : 'Failed' }; }
};
export const removeBlacklistAction = async (id: string): Promise<ActionResponse> => {
  try { const res = await serverMutation(`/api/blacklist/${id}`, undefined, 'DELETE'); revalidatePath('/dashboard/admin/blacklist'); return { success: true, message: res.message }; }
  catch (e) { return { success: false, message: e instanceof Error ? e.message : 'Failed' }; }
};
