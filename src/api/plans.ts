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

export interface PlanDetails {
  plan: Plan;
  subscribers: Array<{
    _id: string;
    name: string;
    phone: string;
    agent?: {
      _id: string;
      name: string;
    };
    status: 'active' | 'suspended';
    createdAt: string;
  }>;
}

/**
 * Get all plans
 */
export const getPlans = async (): Promise<ApiResponse<Plan[]>> => {
  const response = await client.get<ApiResponse<Plan[]>>('/admin/plans');
  return response.data;
};

/**
 * Get plan by ID (returns plan with subscribers)
 */
export const getPlan = async (id: string): Promise<ApiResponse<PlanDetails>> => {
  const response = await client.get<ApiResponse<PlanDetails>>(`/admin/plans/${id}`);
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
  // Backend expects 'price' not 'priceUSD'
  const response = await client.post<ApiResponse<Plan>>('/admin/plans', {
    name: data.name,
    price: data.priceUSD,
    description: data.description,
  });
  return response.data;
};

/**
 * Update plan
 */
export const updatePlan = async (
  id: string,
  data: { name?: string; priceUSD?: number; description?: string }
): Promise<ApiResponse<Plan>> => {
  // Backend expects 'price' not 'priceUSD'
  const requestData: any = {};
  if (data.name !== undefined) requestData.name = data.name;
  if (data.priceUSD !== undefined) requestData.price = data.priceUSD;
  if (data.description !== undefined) requestData.description = data.description;

  const response = await client.put<ApiResponse<Plan>>(`/admin/plans/${id}`, requestData);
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
 * Activate plan
 */
export const activatePlan = async (id: string): Promise<ApiResponse<Plan>> => {
  const response = await client.put<ApiResponse<Plan>>(`/admin/plans/${id}/active`);
  return response.data;
};

/**
 * Delete plan
 */
export const deletePlan = async (id: string): Promise<void> => {
  await client.delete(`/admin/plans/${id}`);
};

