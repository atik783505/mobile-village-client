'use server';

import { serverFetch, serverMutation } from '../core/server';
import type { ActionResponse } from '@/types';

export interface ProfileData {
  id: string; name: string; email: string; role: string;
  emailVerified: boolean; image: string | null; createdAt: string;
  phone: string | null; address: string | null;
}

export const getProfileAction = async (): Promise<ActionResponse<ProfileData>> => {
  try {
    const res = await serverFetch('/api/users/me');
    return { success: true, data: res.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Could not load profile.' };
  }
};

export const updateProfileAction = async (input: { name: string; image?: string | null }): Promise<ActionResponse<ProfileData>> => {
  try {
    const res = await serverMutation('/api/users/me', input, 'PATCH');
    return { success: true, data: res.data, message: res.message };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Could not update profile.' };
  }
};
