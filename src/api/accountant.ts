/**
 * Accountant APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { Agent, Statistics } from './admin';
import { Payment } from './payments';
import { Area } from './areas';
import { Subscriber } from './subscribers';
import { Settings } from './settings';

export interface AccountantAgent extends Agent {
  totalPayments: number;
  totalRevenue: number;
  totalSubscribers: number;
  pendingBalance: number;
  lastSettlementDate?: string;
}

export interface AccountantSummary {
  totalRevenue: number;
  totalPayments: number;
  totalSubscribers: number;
  totalAgents: number;
  pendingSettlements: number;
  completedSettlements: number;
  averagePayment: number;
  revenueByMonth?: Array<{
    month: string;
    revenue: number;
    payments: number;
  }>;
}

/**
 * Get all agents with payments (for accountant)
 * Note: This uses /accountants/agents which requires filter and paymentReceived params
 */
export const getAccountantAgents = async (
  page: number = 1,
  filters?: Record<string, any>
): Promise<ApiResponse<AccountantAgent[]>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));

  // Always send required filter parameters (server requires them)
  params.append('filter', filters?.filter || 'all');
  params.append('paymentReceived', filters?.paymentReceived || 'all');

  // Add any other custom filters
  if (filters) {
    Object.keys(filters).forEach((key) => {
      // Skip filter and paymentReceived as they're already added
      if (key === 'filter' || key === 'paymentReceived') return;
      if (filters[key] !== undefined && filters[key] !== null && filters[key] !== '') {
        params.append(key, String(filters[key]));
      }
    });
  }

  const response = await client.get<ApiResponse<AccountantAgent[]>>(
    `/accountants/agents?${params.toString()}`
  );
  return response.data;
};

/**
 * Get accountant summary
 * Note: Returns Statistics structure (same as /admin/statistics)
 */
export const getAccountantSummary = async (): Promise<ApiResponse<Statistics>> => {
  const response = await client.get<ApiResponse<Statistics>>('/accountants/summary');
  return response.data;
};

/**
 * Get agent by ID with payment details (for accountant)
 */
export const getAccountantAgentById = async (id: string): Promise<ApiResponse<any>> => {
  const response = await client.get<ApiResponse<any>>(`/accountants/agents/${id}`);
  return response.data;
};

/**
 * Mark settlement (Accountant) - تصغير حساب الوكيل
 */
export const markAccountantSettlement = async (
  agentId: string
): Promise<ApiResponse<any>> => {
  const response = await client.put<ApiResponse<any>>(
    `/accountants/settlements/${agentId}/marked`
  );
  return response.data;
};

/**
 * Receive payment from agent (Accountant) - استلام المدفوعات من وكيل
 * Only for accountants with canMakeReset = true
 */
export const receivePaymentFromAgent = async (
  agentId: string
): Promise<ApiResponse<any>> => {
  const response = await client.put<ApiResponse<any>>(
    `/accountants/payments/received/${agentId}`
  );
  return response.data;
};

/**
 * Update exchange rate (Accountant) - تحديث سعر الصرف
 * Only for accountants with canHandleExchangeRate = true
 */
export const updateAccountantExchangeRate = async (
  exchangeRate: number
): Promise<ApiResponse<Settings>> => {
  // Server expects 'price' not 'exchangeRate'
  const response = await client.put<ApiResponse<Settings>>(
    '/accountants/exchangeRate',
    { price: exchangeRate }
  );
  return response.data;
};

/**
 * Get all areas (Accountant) - Get all areas with pagination
 */
export const getAccountantAreas = async (
  page: number = 1
): Promise<ApiResponse<Area[]>> => {
  const response = await client.get<ApiResponse<Area[]>>(
    `/accountants/areas?page=${page}`
  );
  return response.data;
};

/**
 * Get unpaid subscribers (Accountant) - Get all unpaid subscribers with pagination and filter by area
 */
export const getAccountantUnpaidSubscribers = async (
  page: number = 1,
  areaId?: string
): Promise<ApiResponse<Subscriber[]>> => {
  const params = new URLSearchParams();
  params.append('page', page.toString());
  if (areaId) {
    params.append('area', areaId);
  }

  const response = await client.get<ApiResponse<Subscriber[]>>(
    `/accountants/subscribers/not-paid?${params.toString()}`
  );
  return response.data;
};

/**
 * Get settlement by area (Accountant) - Get all settlement by area
 */
export const getAccountantSettlementByArea = async (
  areaId: string
): Promise<ApiResponse<any>> => {
  const response = await client.get<ApiResponse<any>>(
    `/accountants/settlement/area/${areaId}`
  );
  return response.data;
};

/**
 * Get all settlements (Accountant) - Uses /accountants/agents
 * Note: According to server code, /accountants/agents calls getAllSettlements internally
 * and returns Settlement[] structure, not AccountantAgent[]
 * @param page - Page number for pagination
 * @param filter - Filter by marked status: 'all' | 'marked' | 'notMarked'
 * @param paymentReceived - Filter by payment received: 'all' | 'received' | 'notReceived'
 */
export const getAccountantSettlements = async (
  page: number = 1,
  filter?: 'all' | 'marked' | 'notMarked',
  paymentReceived?: 'all' | 'received' | 'notReceived'
): Promise<ApiResponse<any[]>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));

  // Always send filter parameter (server requires it)
  params.append('filter', filter || 'all');

  // Always send paymentReceived parameter (server requires it)
  params.append('paymentReceived', paymentReceived || 'all');

  const response = await client.get<ApiResponse<any[]>>(
    `/accountants/agents?${params.toString()}`
  );
  return response.data;
};


