/**
 * Agent APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { Subscriber } from './subscribers';
import { Payment } from './payments';

/**
 * Get agent's subscribers
 */
export const getAgentSubscribers = async (page: number = 1): Promise<ApiResponse<Subscriber[]>> => {
  const response = await client.get<ApiResponse<Subscriber[]>>(`/agents/subscribers?page=${page}`);
  return response.data;
};

/**
 * Get agent's towers (if canViewTowers = true)
 */
export const getAgentTowers = async (page: number = 1): Promise<ApiResponse<any[]>> => {
  const response = await client.get<ApiResponse<any[]>>(`/agents/towers?page=${page}`);
  return response.data;
};

