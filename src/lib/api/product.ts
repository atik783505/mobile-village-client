'use server';

import { serverFetch } from "../core/server";

export interface ProductFilters {
  search?: string;
  brand?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  sortBy?: 'newest' | 'price_asc' | 'price_desc';
  /** Admin only: also return archived (isAvailable=false) products. */
  includeArchived?: boolean;
}

function buildQuery(filters: ProductFilters = {}): string {
  const params = new URLSearchParams();
  if (filters.search)    params.set('search',   filters.search);
  if (filters.brand)     params.set('brand',    filters.brand);
  if (filters.category)  params.set('category', filters.category);
  if (filters.minPrice)  params.set('minPrice', filters.minPrice);
  if (filters.maxPrice)  params.set('maxPrice', filters.maxPrice);
  if (filters.inStock)   params.set('inStock',  'true');
  if (filters.sortBy && filters.sortBy !== 'newest') params.set('sortBy', filters.sortBy);
  if (filters.includeArchived) params.set('includeArchived', 'true');
  const q = params.toString();
  return q ? `?${q}` : '';
}

export const getAllProducts = async (filters?: ProductFilters) => {
  try {
    const res = await serverFetch(`/api/products${buildQuery(filters)}`);
    return res.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

// Admin catalogue — includes archived products so they can be restored.
// serverFetch forwards the session token, which the API requires before
// honouring includeArchived.
export const getAdminProducts = async () => getAllProducts({ includeArchived: true });

export const getFlashSaleProducts = async () => {
  try {
    const res = await serverFetch('/api/products/flash-sale');
    return res.data;
  } catch (error) {
    console.error('Error fetching flash sale products:', error);
    return [];
  }
};

export const getProduct = async (id: string) => {
  try {
    const res = await serverFetch(`/api/products/${id}`);
    return res.data;
  } catch (error) {
    console.error('Error fetching product:', error);
    throw error;
  }
};

export interface CategoryData { name: string; count: number; image: string | null }

export const getCategories = async (): Promise<CategoryData[]> => {
  try {
    const res = await serverFetch('/api/categories');
    return res.data ?? [];
  } catch {
    return [];
  }
};
