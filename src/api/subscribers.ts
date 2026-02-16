/**
 * Subscribers APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Subscriber {
  _id: string;
  name: string;
  phone: string;
  plan: {
    _id: string;
    name: string;
    priceUSD: number;
  };
  agent: {
    _id: string;
    name: string;
  };
  area?: {
    _id: string;
    name: string;
  };
  section?: {
    _id: string;
    name: string;
    tower?: string | {
      _id: string;
      name: string;
    };
  };
  ipAddress?: string;
  router?: string;
  status: 'paid' | 'unpaid' | 'overdue';
  nextPaymentDate?: string;
  whatsappReminder: boolean;
  createdAt: string;
}

/**
 * Get all subscribers
 */
export const getSubscribers = async (page: number = 1): Promise<ApiResponse<Subscriber[]>> => {
  const response = await client.get<ApiResponse<Subscriber[]>>(`/subscribers?page=${page}`);
  return response.data;
};

/**
 * Get subscribers by area
 */
export const getSubscribersByArea = async (areaId: string, page: number = 1): Promise<ApiResponse<Subscriber[]>> => {
  const response = await client.get<ApiResponse<Subscriber[]>>(`/subscribers/area/${areaId}?page=${page}`);
  return response.data;
};

/**
 * Get subscriber by ID
 */
export const getSubscriber = async (id: string): Promise<ApiResponse<Subscriber>> => {
  const response = await client.get<ApiResponse<Subscriber>>(`/subscribers/${id}`);
  return response.data;
};

/**
 * Create subscriber
 */
export const createSubscriber = async (data: {
  name: string;
  phone: string;
  plan: string;
  agent: string;
  section: string;
  freeMonthUsed: boolean;
  paidMonths?: number;
  ipAddress?: string;
  router?: string;
}): Promise<ApiResponse<Subscriber>> => {
  const response = await client.post<ApiResponse<Subscriber>>('/subscribers', data);
  return response.data;
};

/**
 * Update subscriber
 */
export const updateSubscriber = async (
  id: string,
  data: { name?: string; phone?: string; plan?: string }
): Promise<ApiResponse<Subscriber>> => {
  const response = await client.put<ApiResponse<Subscriber>>(`/subscribers/${id}`, data);
  return response.data;
};

/**
 * Delete subscriber
 */
export const deleteSubscriber = async (id: string): Promise<void> => {
  await client.delete(`/subscribers/${id}`);
};

/**
 * Toggle WhatsApp reminder
 */
export const toggleWhatsAppReminder = async (id: string): Promise<ApiResponse<Subscriber>> => {
  const response = await client.put<ApiResponse<Subscriber>>(`/subscribers/whatsapp/${id}`);
  return response.data;
};

