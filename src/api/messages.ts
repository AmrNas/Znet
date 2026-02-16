/**
 * Messages APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Message {
  _id: string;
  message: string;
  recipients: string[]; // Array of ObjectIds (populated users)
  sentCount?: number;
  failedCount?: number;
  status?: 'scheduled' | 'completed';
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageRequest {
  message: string;
  type: 'all' | 'agents' | 'subscribers' | 'area' | 'towers';
  area?: string; // Required when type is 'area'
  towers?: string[]; // Required when type is 'towers'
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

/**
 * Delete message
 * WARNING: This endpoint does NOT exist on the server!
 * This function will fail if called. Server needs to implement DELETE /admin/messages/:id
 */
export const deleteMessage = async (id: string): Promise<void> => {
  console.warn('⚠️ deleteMessage: This endpoint is NOT implemented on the server');
  throw new Error('هذه الخاصية غير مدعومة حالياً - لا يمكن حذف الرسالة');
  // await client.delete(`/admin/messages/${id}`);
};
