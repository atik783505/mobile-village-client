'use server';

import { revalidatePath } from 'next/cache';
import { serverFetch, serverMutation } from '../core/server';
import { ActionResponse } from '@/types';

export const getWishlistAction = async (): Promise<ActionResponse> => {
  try {
    const res = await serverFetch('/api/wishlist');
    return { success: true, data: res.data, count: res.count };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed to fetch wishlist' };
  }
};

export const addToWishlistAction = async (productId: string, notifyOnRestock = false): Promise<ActionResponse> => {
  try {
    const res = await serverMutation('/api/wishlist', { productId, notifyOnRestock }, 'POST');
    revalidatePath('/dashboard/user/wishlist');
    return { success: true, data: res.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed to add to wishlist' };
  }
};

export const removeFromWishlistAction = async (productId: string): Promise<ActionResponse> => {
  try {
    const res = await serverMutation(`/api/wishlist/${productId}`, undefined, 'DELETE');
    revalidatePath('/dashboard/user/wishlist');
    return { success: true, message: res.message };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed to remove from wishlist' };
  }
};

export const toggleRestockNotifyAction = async (productId: string): Promise<ActionResponse> => {
  try {
    const res = await serverMutation(`/api/wishlist/${productId}/notify`, {}, 'PATCH');
    revalidatePath('/dashboard/user/wishlist');
    return { success: true, data: res.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Failed' };
  }
};
