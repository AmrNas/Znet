/**
 * Settings APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Settings {
  exchangeRate: number;
  message: string;
}

/**
 * Get system settings
 */
export const getSettings = async (): Promise<ApiResponse<Settings>> => {
  const response = await client.get<ApiResponse<Settings>>('/settings');
  return response.data;
};

/**
 * Update exchange rate
 */
export const updateExchangeRate = async (exchangeRate: number): Promise<ApiResponse<Settings>> => {
  // Server expects 'price' not 'exchangeRate'
  const response = await client.put<ApiResponse<Settings>>('/settings', { price: exchangeRate });
  return response.data;
};

/**
 * Update system message
 */
export const updateSystemMessage = async (message: string): Promise<ApiResponse<Settings>> => {
  const response = await client.put<ApiResponse<Settings>>('/settings/message', { message });
  return response.data;
};

