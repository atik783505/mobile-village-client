'use server';

import { ActionResponse } from "@/types";
import { serverFetch } from "../core/server";

export const getCartAction = async (): Promise<ActionResponse> => {
    try {
        const res = await serverFetch('/api/cart');
        return { success: true, data: res.data };
    } catch (error) {
        // Guest user hole auth error — return success: false instead of throwing
        console.log('[getCartAction] Error (guest expected):', error instanceof Error ? error.message : error);
        return { success: false, message: 'No server cart', data: null };
    }
}
