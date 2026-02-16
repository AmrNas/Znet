/**
 * Free Subscribers APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { Subscriber } from './subscribers';

export interface FreeSubscriber {
  _id: string;
  name: string;
  phone: string;
  plan: {
    _id: string;
    name: string;
    priceUSD: number;
  };
  section: {
    _id: string;
    name: string;
    tower?: string | {
      _id: string;
      name: string;
      area?: {
        _id: string;
        name: string;
      };
    };
  };
  ipAddress?: string;
  router?: string;
  status: 'active' | 'suspended';
  createdAt: string;
  updatedAt: string;
}

/**
 * Get all free subscribers
 */
export const getFreeSubscribers = async (page: number = 1): Promise<ApiResponse<FreeSubscriber[]>> => {
  const response = await client.get<ApiResponse<FreeSubscriber[]>>(`/freesubscribers?page=${page}`);
  return response.data;
};

/**
 * Get free subscriber by ID
 */
export const getFreeSubscriber = async (id: string): Promise<ApiResponse<FreeSubscriber>> => {
  const response = await client.get<ApiResponse<FreeSubscriber>>(`/freesubscribers/${id}`);
  return response.data;
};

/**
 * Create free subscriber
 */
export const createFreeSubscriber = async (data: {
  name: string;
  phone: string;
  plan: string;
  section: string;
  ipAddress?: string;
  router?: string;
}): Promise<ApiResponse<FreeSubscriber>> => {
  const response = await client.post<ApiResponse<FreeSubscriber>>('/freesubscribers', data);
  return response.data;
};

/**
 * Update free subscriber
 */
export const updateFreeSubscriber = async (
  id: string,
  data: { name?: string; phone?: string; plan?: string }
): Promise<ApiResponse<FreeSubscriber>> => {
  const response = await client.put<ApiResponse<FreeSubscriber>>(`/freesubscribers/${id}`, data);
  return response.data;
};

/**
 * Upgrade free subscriber to regular subscriber
 */
export const upgradeFreeSubscriber = async (id: string): Promise<ApiResponse<Subscriber>> => {
  const response = await client.put<ApiResponse<Subscriber>>(`/freesubscribers/upgrade/${id}`);
  return response.data;
};

/**
 * Delete free subscriber
 */
export const deleteFreeSubscriber = async (id: string): Promise<void> => {
  await client.delete(`/freesubscribers/${id}`);
};
