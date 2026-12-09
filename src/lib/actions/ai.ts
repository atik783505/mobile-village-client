'use server';

import { serverMutation } from '../core/server';
import { ActionResponse } from '@/types';

// Admin AI: generate product copy from name/brand/category/specs.
// Server enforces admin-only; falls back to a template if AI is down.
export const generateAiDescription = async (input: {
  name: string;
  brand?: string;
  category?: string;
  specifications?: string;
}): Promise<ActionResponse> => {
  try {
    const res = await serverMutation('/api/ai/admin/description', input);
    return { success: true, data: res.data };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Could not generate description.',
    };
  }
};

export const aiReviewSummary = async (productId: string): Promise<ActionResponse> => {
  try {
    const res = await serverMutation('/api/ai/admin/review-summary', { productId });
    return { success: true, data: res.data };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Could not summarise reviews.',
    };
  }
};
