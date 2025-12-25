/**
 * Plans APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Plan {
  _id: string;
  name: string;
  priceUSD: number;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Get all plans
 */
export const getPlans = async (): Promise<ApiResponse<Plan[]>> => {
  const response = await client.get<ApiResponse<Plan[]>>('/admin/plans');
  return response.data;
};

/**
 * Get plan by ID
 */
export const getPlan = async (id: string): Promise<ApiResponse<Plan>> => {
  const response = await client.get<ApiResponse<Plan>>(`/admin/plans/${id}`);
  return response.data;
};

/**
 * Create plan
 */
export const createPlan = async (data: {
  name: string;
  priceUSD: number;
  description?: string;
}): Promise<ApiResponse<Plan>> => {
  const response = await client.post<ApiResponse<Plan>>('/admin/plans', data);
  return response.data;
};

/**
 * Update plan
 */
export const updatePlan = async (
  id: string,
  data: { name?: string; priceUSD?: number; description?: string }
): Promise<ApiResponse<Plan>> => {
  const response = await client.put<ApiResponse<Plan>>(`/admin/plans/${id}`, data);
  return response.data;
};

/**
 * Deactivate plan
 */
export const deactivatePlan = async (id: string): Promise<ApiResponse<Plan>> => {
  const response = await client.put<ApiResponse<Plan>>(`/admin/plans/${id}/unactive`);
  return response.data;
};

/**
 * Delete plan
 */
export const deletePlan = async (id: string): Promise<void> => {
  await client.delete(`/admin/plans/${id}`);
};

