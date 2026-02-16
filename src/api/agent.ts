/**
 * Agent APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { Subscriber } from './subscribers';
import { Payment } from './payments';
import { Tower } from './towers';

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
export const getAgentTowers = async (page: number = 1): Promise<ApiResponse<Tower[]>> => {
  const response = await client.get<ApiResponse<Tower[]>>(`/agents/towers?page=${page}`);
  return response.data;
};

/**
 * Get agent's not paid subscribers
 */
export const getAgentNotPaidSubscribers = async (page: number = 1): Promise<ApiResponse<Subscriber[]>> => {
  const response = await client.get<ApiResponse<Subscriber[]>>(`/agents/subscribers/not-paid?page=${page}`);
  return response.data;
};

/**
 * Get all plans (Agent)
 */
export const getAgentPlans = async (): Promise<ApiResponse<any[]>> => {
  const response = await client.get<ApiResponse<any[]>>('/agents/plans');
  return response.data;
};
