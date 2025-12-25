/**
 * Admin APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Agent {
  _id: string;
  name: string;
  phone: string;
  commissionRate: number;
  status: 'active' | 'inactive';
  canViewTowers: boolean;
  areas?: string[];
  balance?: number;
}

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
  };
  status: 'paid' | 'unpaid' | 'overdue';
  nextPaymentDate?: string;
  whatsappReminder: boolean;
  createdAt: string;
}

export interface Accountant {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  role: 'accountant';
  createdAt: string;
  updatedAt: string;
}

export interface Statistics {
  totalSubscribers: number;
  activeSubscribers: number;
  totalAgents: number;
  totalRevenue: number;
  pendingPayments: number;
  overdueSubscribers: number;
  totalPlans: number;
  totalAreas: number;
}

/**
 * Get all agents
 */
export const getAgents = async (page: number = 1): Promise<ApiResponse<Agent[]>> => {
  const response = await client.get<ApiResponse<Agent[]>>(`/admin/agents?page=${page}`);
  return response.data;
};

/**
 * Create agent
 */
export const createAgent = async (data: {
  name: string;
  phone: string;
  password: string;
  commissionRate: number;
}): Promise<ApiResponse<Agent>> => {
  const response = await client.post<ApiResponse<Agent>>('/admin/agents', data);
  return response.data;
};

/**
 * Update agent
 */
export const updateAgent = async (
  id: string,
  data: { name?: string; phone?: string }
): Promise<ApiResponse<Agent>> => {
  const response = await client.put<ApiResponse<Agent>>(`/admin/user/${id}`, data);
  return response.data;
};

/**
 * Get statistics
 */
export const getStatistics = async (): Promise<ApiResponse<Statistics>> => {
  const response = await client.get<ApiResponse<Statistics>>('/admin/statistics');
  return response.data;
};

/**
 * Get all accountants
 */
export const getAccountants = async (page: number = 1): Promise<ApiResponse<Accountant[]>> => {
  const response = await client.get<ApiResponse<Accountant[]>>(`/admin/accountants?page=${page}`);
  return response.data;
};

/**
 * Create accountant
 */
export const createAccountant = async (data: {
  name: string;
  phone: string;
  password: string;
  email?: string;
}): Promise<ApiResponse<Accountant>> => {
  const response = await client.post<ApiResponse<Accountant>>('/admin/accountants', data);
  return response.data;
};

/**
 * Update accountant
 */
export const updateAccountant = async (
  id: string,
  data: { name?: string; phone?: string; email?: string }
): Promise<ApiResponse<Accountant>> => {
  const response = await client.put<ApiResponse<Accountant>>(`/admin/accountants/${id}`, data);
  return response.data;
};

/**
 * Delete accountant
 */
export const deleteAccountant = async (id: string): Promise<void> => {
  await client.delete(`/admin/accountants/${id}`);
};

