'use server';

import { revalidatePath } from 'next/cache';
import { serverFetch, serverMutation, guestMutation } from '../core/server';
import { ActionResponse, CreateOrderPayload, Order, OrderStatusHistoryEntry } from '@/types';

// Logged-in user — DB cart থেকে order
export const createOrderAction = async (
  payload: CreateOrderPayload
): Promise<ActionResponse<Order>> => {
  try {
    const res = await serverMutation('/api/orders/create', payload, 'POST');
    revalidatePath('/dashboard/user/orders');
    revalidatePath('/allcart');
    return { success: true, data: res.data, message: res.message };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};

// Guest user — localStorage items body তে পাঠাই, auth লাগে না
export const createGuestOrderAction = async (
  payload: CreateOrderPayload & { items: { productId: string; quantity: number }[] }
): Promise<ActionResponse<Order>> => {
  try {
    const res = await guestMutation('/api/orders/guest', payload, 'POST');
    return { success: true, data: res.data, message: res.message };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};

// User নিজের orders
export const getUserOrdersAction = async (): Promise<ActionResponse<Order[]>> => {
  try {
    const res = await serverFetch('/api/orders/my-orders');
    return { success: true, data: res.data, count: res.count };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};

// Admin — সব orders
export const getAllOrdersAction = async (): Promise<ActionResponse<Order[]>> => {
  try {
    const res = await serverFetch('/api/orders/admin/all');
    return { success: true, data: res.data, count: res.count };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};

// Admin — order status update
export const updateOrderStatusAction = async (
  orderId: string,
  orderStatus: string
): Promise<ActionResponse<Order>> => {
  try {
    const res = await serverMutation(
      `/api/orders/admin/${orderId}/status`,
      { orderStatus },
      'PATCH'
    );
    revalidatePath('/dashboard/admin/orders');
    revalidatePath('/dashboard/user/orders');
    revalidatePath('/dashboard');
    return { success: true, data: res.data, message: res.message };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};

// Customer — nijer order cancel (PENDING/PREORDER only, server enforced)
export const cancelOrderAction = async (
  orderId: string,
  reason?: string
): Promise<ActionResponse<Order>> => {
  try {
    const res = await serverMutation(
      `/api/orders/${orderId}/cancel`,
      reason ? { reason } : {},
      'PATCH'
    );
    revalidatePath('/dashboard/user/orders');
    revalidatePath(`/dashboard/user/orders/${orderId}`);
    revalidatePath('/dashboard');
    return { success: true, data: res.data, message: res.message };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};

// Guest order tracking — phone + order code, no login
export type TrackedOrder = {
  code: string; status: string; estimate: string;
  timeline: { status: string; done: boolean; current: boolean; at: string | null }[];
  history: { fromStatus: string | null; toStatus: string; actor: string; reason: string | null; createdAt: string }[];
  customerName: string; maskedAddress: string; phone: string;
  totalPrice: number; discountAmount: number; paymentMethod: string;
  createdAt: string; updatedAt: string;
  items: { name: string; quantity: number; price: number; image: string | null }[];
};
export const trackGuestOrderAction = async (
  phone: string, orderId: string
): Promise<ActionResponse<TrackedOrder>> => {
  try {
    const res = await guestMutation('/api/orders/track', { phone, orderId }, 'POST');
    return { success: true, data: res.data, message: res.message };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};

// Status history — customer nijer order, admin jekono order
export const getMyOrderHistoryAction = async (
  orderId: string
): Promise<ActionResponse<OrderStatusHistoryEntry[]>> => {
  try {
    const res = await serverFetch(`/api/orders/${orderId}/history`);
    return { success: true, data: res.data };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};
export const getAdminOrderHistoryAction = async (
  orderId: string
): Promise<ActionResponse<OrderStatusHistoryEntry[]>> => {
  try {
    const res = await serverFetch(`/api/orders/admin/${orderId}/history`);
    return { success: true, data: res.data };
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Something went wrong';
    return { success: false, message: msg };
  }
};
