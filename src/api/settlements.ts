/**
 * Settlements APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Settlement {
  _id: string;
  agent: {
    _id: string;
    name: string;
    phone: string;
  };
  amount: number;
  currency: string;
  status: 'pending' | 'marked' | 'completed' | 'cancelled';
  settlementDate: string;
  markedAt?: string;
  markedBy?: {
    _id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AgentSettlement {
  _id: string;
  amount: number;
  currency: string;
  status: 'pending' | 'marked' | 'completed';
  settlementDate: string;
  markedAt?: string;
  currentBalance: number;
  lastSettlementDate?: string;
}

/**
 * Get all settlements (Admin/Accountant)
 */
export const getSettlements = async (
  page: number = 1,
  filters?: { status?: string; agentId?: string }
): Promise<ApiResponse<Settlement[]>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));
  
  if (filters) {
    if (filters.status) {
      params.append('status', filters.status);
    }
    if (filters.agentId) {
      params.append('agentId', filters.agentId);
    }
  }
  
  const response = await client.get<ApiResponse<Settlement[]>>(
    `/admin/settlements?${params.toString()}`
  );
  return response.data;
};

/**
 * Get agent's settlements
 */
export const getAgentSettlements = async (): Promise<ApiResponse<AgentSettlement[]>> => {
  const response = await client.get<ApiResponse<AgentSettlement[]>>('/agents/settlements');
  return response.data;
};

/**
 * Get agent's settlement summary
 */
export const getAgentSettlementSummary = async (): Promise<ApiResponse<{
  currentBalance: number;
  pendingSettlements: number;
  lastSettlementDate?: string;
  totalSettlements: number;
}>> => {
  const response = await client.get<ApiResponse<{
    currentBalance: number;
    pendingSettlements: number;
    lastSettlementDate?: string;
    totalSettlements: number;
  }>>('/agents/settlements/summary');
  return response.data;
};

/**
 * Mark settlement (Admin/Accountant) - تصغير حساب الوكيل
 */
export const markSettlement = async (
  settlementId: string
): Promise<ApiResponse<Settlement>> => {
  const response = await client.put<ApiResponse<Settlement>>(
    `/admin/settlements/${settlementId}/mark`
  );
  return response.data;
};

/**
 * Mark multiple settlements
 */
export const markSettlements = async (
  settlementIds: string[]
): Promise<ApiResponse<Settlement[]>> => {
  const response = await client.put<ApiResponse<Settlement[]>>(
    '/admin/settlements/mark',
    { settlementIds }
  );
  return response.data;
};

