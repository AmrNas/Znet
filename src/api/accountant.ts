/**
 * Accountant APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { Agent } from './admin';
import { Payment } from './payments';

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
 */
export const getAccountantAgents = async (
  page: number = 1,
  filters?: Record<string, any>
): Promise<ApiResponse<AccountantAgent[]>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));
  
  if (filters) {
    Object.keys(filters).forEach((key) => {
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
 */
export const getAccountantSummary = async (): Promise<ApiResponse<AccountantSummary>> => {
  const response = await client.get<ApiResponse<AccountantSummary>>('/accountants/summary');
  return response.data;
};

