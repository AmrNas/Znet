/**
 * Messages APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Message {
  _id: string;
  message: string;
  recipients: {
    subscribers?: string[];
    agents?: string[];
    areas?: string[];
    paymentStatus?: 'paid' | 'unpaid' | 'overdue';
  };
  recipientCount: number;
  sentAt: string;
  createdAt: string;
}

export interface SendMessageRequest {
  message: string;
  recipients: {
    subscribers?: string[];
    agents?: string[];
    areas?: string[];
    paymentStatus?: 'paid' | 'unpaid' | 'overdue';
  };
}

/**
 * Get all messages
 */
export const getMessages = async (page: number = 1): Promise<ApiResponse<Message[]>> => {
  const response = await client.get<ApiResponse<Message[]>>(`/admin/messages?page=${page}`);
  return response.data;
};

/**
 * Send message
 */
export const sendMessage = async (data: SendMessageRequest): Promise<ApiResponse<Message>> => {
  const response = await client.post<ApiResponse<Message>>('/admin/messages', data);
  return response.data;
};

