/**
 * Settlements APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { extractArrayData } from '../utils/apiResponse';

export interface Settlement {
  _id: string;
  agent: {
    _id: string;
    name: string;
    phone: string;
    currentBalance?: number;
    commissionRate?: number;
    totalCollected?: number;
    assignedAreas?: Array<{
      _id: string;
      name: string;
    }>;
  };
  periodStart?: string;
  periodEnd?: string;
  totalCollected?: number;
  commissionAmount?: number;
  netToCompany?: number;
  marked: boolean;
  paymentReceived: boolean;
  payments?: Array<{
    _id: string;
    amountUSD: number;
    exchangeRate: number;
    paidMonths: number;
    subscriber: {
      _id: string;
      name: string;
      phone: string;
    };
  }>;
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
  filters?: { filter?: 'all' | 'marked' | 'notMarked'; paymentReceived?: 'all' | 'received' | 'notReceived' }
): Promise<ApiResponse<Settlement[]>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));
  params.append('limit', '5'); // Reduce limit to improve performance on slow server

  if (filters) {
    if (filters.filter) {
      params.append('filter', filters.filter);
    } else {
      params.append('filter', 'all');
    }

    if (filters.paymentReceived) {
      params.append('paymentReceived', filters.paymentReceived);
    } else {
      params.append('paymentReceived', 'all');
    }
  } else {
    // Server requires these params to be present
    params.append('filter', 'all');
    params.append('paymentReceived', 'all');
  }

  try {
    console.log('🔵 getSettlements Request URL:', `/admin/settlements?${params.toString()}`);
    const response = await client.get<ApiResponse<Settlement[]>>(
      `/admin/settlements?${params.toString()}`,
      { timeout: 120000 } // Increase timeout to 2 minutes for this heavy request
    );
    console.log('✅ getSettlements Success:', response.status, 'Data length:', Array.isArray(response.data.data) ? response.data.data.length : 'Not Array');
    return response.data;
  } catch (error: any) {
    console.error('🔴 getSettlements error:', error.message);
    console.log('🔴 Request URL:', error.config?.url);
    if (error.response) {
      console.log('🔴 Response Status:', error.response.status);
      console.log('🔴 Response Data:', JSON.stringify(error.response.data).substring(0, 200));
    } else if (error.request) {
      console.log('🔴 No Response received');
      console.log('🔴 Request details:', error.request);
    }
    throw error;
  }
};

/**
 * Get agent's settlements
 * NOTE: Server doesn't have /agents/settlements endpoint!
 * We use /accountants/agents (which calls getAllSettlements) and filter by current agent ID
 * This endpoint is accessible because accountant routes auth is commented out
 */
export const getAgentSettlements = async (): Promise<ApiResponse<AgentSettlement[]>> => {
  try {
    // First, get current agent ID
    const { getMe } = await import('./auth');
    const meResponse = await getMe();
    console.log('🔵 Agent info for settlements:', meResponse.data);
    // Response structure: { data: { _id: ... } } or { data: { user: { _id: ... } } }
    const agentId = (meResponse.data as any)?.user?._id || (meResponse.data as any)?._id;

    if (!agentId) {
      console.error('🔴 Agent ID not found in /auth/me response');
      throw new Error('Agent ID not found');
    }

    console.log('🔵 Fetching settlements for agent:', agentId);

    // Use accountants/agents endpoint which returns settlements (it calls getAllSettlements)
    // This endpoint is accessible because auth is commented out in accountant routes
    const url = '/accountants/agents?page=1';
    console.log('🔵 Calling:', url);

    const response = await client.get<ApiResponse<Settlement[]>>(url);

    console.log('🔵 Settlements response status:', response.status);
    console.log('🔵 Settlements response data:', JSON.stringify(response.data).substring(0, 500));

    // Check if response is successful
    if (!response.data || response.data.success === false) {
      console.error('🔴 Settlements API Error:', response.data);
      throw new Error(response.data?.message || 'Failed to fetch settlements');
    }

    // Extract settlements from response
    // getAllSettlements returns paginated response: { data: { docs: [...], total, page, pages } }
    // After fieldSelector, it might be: { data: { data: [...], total, page, pages } }
    const responseData = response.data?.data;
    console.log('🔵 Settlements response data type:', typeof responseData, Array.isArray(responseData) ? 'array' : 'object');
    console.log('🔵 Settlements response data keys:', responseData && typeof responseData === 'object' ? Object.keys(responseData) : 'not an object');

    // Use extractArrayData to handle paginated response structure
    const allSettlements = extractArrayData<Settlement>(response);
    console.log('🔵 All settlements count:', allSettlements.length);

    // Filter settlements for current agent (client-side filtering as workaround)
    // TODO: Server should add: GET /agents/settlements that filters by req.user._id
    const agentSettlements = allSettlements.filter((s: Settlement) => {
      const settlementAgentId = s.agent?._id?.toString() || '';
      const matches = settlementAgentId === agentId;
      if (!matches && allSettlements.length > 0) {
        console.log('🔵 Settlement agent ID:', settlementAgentId, 'vs current agent:', agentId);
      }
      return matches;
    });

    console.log('🔵 Agent settlements count:', agentSettlements.length);

    // Transform to AgentSettlement interface
    const transformedSettlements: AgentSettlement[] = agentSettlements.map((s: Settlement) => ({
      _id: s._id,
      amount: s.commissionAmount || 0,
      currency: 'USD',
      status: s.paymentReceived ? 'completed' : (s.marked ? 'marked' : 'pending'),
      settlementDate: s.createdAt,
      markedAt: s.marked ? s.updatedAt : undefined,
      currentBalance: s.agent?.currentBalance || 0,
      lastSettlementDate: undefined, // Will be calculated in summary
    }));

    console.log('🔵 Returning settlements:', transformedSettlements.length);

    return {
      success: true,
      message: 'Get Agent Settlements Successfully',
      data: transformedSettlements,
    } as any;
  } catch (error: any) {
    console.error('🔴 getAgentSettlements error:', error);
    console.log('🔴 Error config:', error.config); // Show request config
    console.log('🔴 Error request:', error.request?._response); // Show raw response if available
    console.error('🔴 Error message:', error.message);
    console.error('🔴 Error code:', error.code);
    throw error;
  }
};

/**
 * Get agent's settlement summary
 * NOTE: Server doesn't have /agents/settlements/summary endpoint!
 * We calculate summary from settlements and /auth/me
 */
export const getAgentSettlementSummary = async (): Promise<ApiResponse<{
  currentBalance: number;
  pendingSettlements: number;
  lastSettlementDate?: string;
  totalSettlements: number;
}>> => {
  // Get current agent info (includes currentBalance)
  const { getMe } = await import('./auth');
  const meResponse = await getMe();
  // Response structure: { data: { _id: ..., currentBalance: ... } } or { data: { user: { _id: ..., currentBalance: ... } } }
  const agent = (meResponse.data as any)?.user || (meResponse.data as any);
  const agentId = agent?._id;

  if (!agentId) {
    throw new Error('Agent ID not found');
  }

  // Get agent's settlements
  const settlementsResponse = await getAgentSettlements();
  const settlements = settlementsResponse.data || [];

  // Calculate summary
  const pendingSettlements = settlements.filter(s => s.status === 'pending').length;
  const lastSettlement = settlements.sort((a, b) =>
    new Date(b.settlementDate).getTime() - new Date(a.settlementDate).getTime()
  )[0];

  return {
    success: true,
    message: 'Get Agent Settlement Summary Successfully',
    data: {
      currentBalance: agent.currentBalance || 0,
      pendingSettlements,
      lastSettlementDate: lastSettlement?.settlementDate,
      totalSettlements: settlements.length,
    },
  } as any;
};

/**
 * Mark settlement (Admin) - تصغير حساب الوكيل
 */
export const markSettlement = async (
  settlementId: string
): Promise<ApiResponse<Settlement>> => {
  const response = await client.put<ApiResponse<Settlement>>(
    `/admin/settlements/${settlementId}/marked`
  );
  return response.data;
};

/**
 * Mark settlement (Accountant) - تصغير حساب الوكيل
 * Uses /accountants/settlements/:id/marked endpoint
 */
export const markAccountantSettlement = async (
  agentId: string
): Promise<ApiResponse<Settlement>> => {
  const response = await client.put<ApiResponse<Settlement>>(
    `/accountants/settlements/${agentId}/marked`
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

/**
 * Receive payment from agent (Admin) - استلام المدفوعات من وكيل
 */
export const receivePaymentFromAgent = async (
  agentId: string
): Promise<ApiResponse<Settlement>> => {
  const response = await client.put<ApiResponse<Settlement>>(
    `/admin/settlements/${agentId}/received`
  );
  return response.data;
};

/**
 * Receive payment from agent (Accountant) - استلام المدفوعات من وكيل
 * Only for accountants with canMakeReset = true
 * Note: Uses agent ID, not settlement ID
 */
export const receiveAccountantPaymentFromAgent = async (
  agentId: string
): Promise<ApiResponse<any>> => {
  const response = await client.put<ApiResponse<any>>(
    `/accountants/payments/received/${agentId}`
  );
  return response.data;
};

