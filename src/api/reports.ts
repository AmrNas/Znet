/**
 * Reports APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface RevenueReport {
  period: string; // 'daily' | 'weekly' | 'monthly' | 'yearly'
  totalRevenue: number;
  totalPayments: number;
  averagePayment: number;
  data: Array<{
    date: string;
    revenue: number;
    payments: number;
  }>;
}

export interface SalesReport {
  period: string;
  totalSubscribers: number;
  newSubscribers: number;
  activeSubscribers: number;
  churnedSubscribers: number;
  data: Array<{
    date: string;
    newSubscribers: number;
    activeSubscribers: number;
  }>;
}

export interface AgentPerformanceReport {
  agentId: string;
  agentName: string;
  totalSubscribers: number;
  totalRevenue: number;
  totalPayments: number;
  averagePayment: number;
  commissionEarned: number;
  performance: 'excellent' | 'good' | 'average' | 'poor';
}

export interface ComparisonReport {
  period: string;
  current: {
    revenue: number;
    subscribers: number;
    payments: number;
  };
  previous: {
    revenue: number;
    subscribers: number;
    payments: number;
  };
  growth: {
    revenue: number; // percentage
    subscribers: number;
    payments: number;
  };
}

export interface ExportData {
  type: 'subscribers' | 'payments' | 'agents' | 'settlements';
  format: 'excel' | 'csv';
  filters?: {
    startDate?: string;
    endDate?: string;
    agentId?: string;
    areaId?: string;
    status?: string;
  };
}

/**
 * Get revenue report
 */
export const getRevenueReport = async (
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly',
  startDate?: string,
  endDate?: string
): Promise<ApiResponse<RevenueReport>> => {
  const params = new URLSearchParams({ period });
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  const response = await client.get<ApiResponse<RevenueReport>>(
    `/admin/reports/revenue?${params.toString()}`
  );
  return response.data;
};

/**
 * Get sales report
 */
export const getSalesReport = async (
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly',
  startDate?: string,
  endDate?: string
): Promise<ApiResponse<SalesReport>> => {
  const params = new URLSearchParams({ period });
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  const response = await client.get<ApiResponse<SalesReport>>(
    `/admin/reports/sales?${params.toString()}`
  );
  return response.data;
};

/**
 * Get agent performance report
 */
export const getAgentPerformanceReport = async (
  startDate?: string,
  endDate?: string
): Promise<ApiResponse<AgentPerformanceReport[]>> => {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  const response = await client.get<ApiResponse<AgentPerformanceReport[]>>(
    `/admin/reports/agents?${params.toString()}`
  );
  return response.data;
};

/**
 * Get comparison report
 */
export const getComparisonReport = async (
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly'
): Promise<ApiResponse<ComparisonReport>> => {
  const response = await client.get<ApiResponse<ComparisonReport>>(
    `/admin/reports/comparison?period=${period}`
  );
  return response.data;
};

/**
 * Export data
 */
export const exportData = async (data: ExportData): Promise<Blob> => {
  const response = await client.post('/admin/export', data, {
    responseType: 'blob',
  });
  return response.data;
};

