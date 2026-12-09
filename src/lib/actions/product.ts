'use server';

import { revalidatePath } from "next/cache";
import { serverMutation } from "../core/server";
import { ActionResponse, ProductData, ReviewData } from "@/types";

export const createProduct = async (productData: ProductData): Promise<ActionResponse> => {
    try {
        const res = await serverMutation('/api/products', productData);
        revalidatePath('/dashboard/admin/manage-product');
        return { success: true, data: res.data, message: res.message };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
        return { success: false, message: errorMessage };
    }
};

export const updateProduct = async (id: string, productData: Partial<ProductData>): Promise<ActionResponse> => {
    try {
        const res = await serverMutation(`/api/products/${id}`, productData, 'PATCH');
        revalidatePath('/dashboard/admin/manage-product');
        revalidatePath(`/dashboard/admin/manage-product/${id}`);
        return { success: true, data: res.data, message: res.message };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
        return { success: false, message: errorMessage };
    }
};

// Server soft-deletes products that have orders (isAvailable=false =
// archived/hidden, order history kept) and hard-deletes the rest.
// `data.archived` / `data.isAvailable === false` tells the UI which happened.
export const deleteProduct = async (id: string): Promise<ActionResponse> => {
    try {
        const res = await serverMutation(`/api/products/${id}`, undefined, 'DELETE');
        revalidatePath('/dashboard/admin/manage-product');
        revalidatePath('/allproduct');
        revalidatePath('/');
        const archived = res.data?.archived === true || res.data?.isAvailable === false;
        return {
            success: true,
            data: { ...(res.data ?? {}), archived },
            message: res.message ?? (archived
                ? 'Product archived — shop theke hide kora hoyeche, order history thik ache.'
                : 'Product deleted successfully.'),
        };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
        return { success: false, message: errorMessage };
    }
};

// Bring an archived product back to the shop.
export const restoreProduct = async (id: string): Promise<ActionResponse> => {
    try {
        const res = await serverMutation(`/api/products/${id}`, { isAvailable: true }, 'PATCH');
        revalidatePath('/dashboard/admin/manage-product');
        revalidatePath('/allproduct');
        revalidatePath('/');
        return { success: true, data: res.data, message: 'Product restored — abar shop-e dekha jabe.' };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
        return { success: false, message: errorMessage };
    }
};

export const addReviewAction = async (
    productId: string, rating: number, comment?: string
): Promise<ActionResponse<ReviewData>> => {
    try {
        const res = await serverMutation(`/api/products/${productId}/reviews`, { rating, comment }, 'POST');
        revalidatePath(`/allproduct/${productId}`);
        return { success: true, data: res.data, message: res.message };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
        return { success: false, message: errorMessage };
    }
};
