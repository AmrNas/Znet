/**
 * Payments APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Payment {
  _id: string;
  subscriber: {
    _id: string;
    name: string;
    phone: string;
  };
  agent: {
    _id: string;
    name: string;
  };
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'cancelled';
  paymentDate: string;
  createdAt: string;
}

/**
 * Get all payments (Admin)
 */
export const getPayments = async (page: number = 1, filters?: Record<string, any>): Promise<ApiResponse<Payment[]>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));
  
  if (filters) {
    Object.keys(filters).forEach((key) => {
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, String(filters[key]));
      }
    });
  }
  
  const response = await client.get<ApiResponse<Payment[]>>(`/admin/payments?${params.toString()}`);
  return response.data;
};

/**
 * Get agent's payments
 */
export const getAgentPayments = async (page: number = 1): Promise<ApiResponse<Payment[]>> => {
  const response = await client.get<ApiResponse<Payment[]>>(`/agents/payments?page=${page}`);
  return response.data;
};

/**
 * Create payment (Agent)
 */
export const createPayment = async (
  subscriberId: string,
  data: {
    amount: number;
    paymentDate?: string;
  }
): Promise<ApiResponse<Payment>> => {
  const response = await client.post<ApiResponse<Payment>>(
    `/agents/payments/${subscriberId}`,
    data
  );
  return response.data;
};

