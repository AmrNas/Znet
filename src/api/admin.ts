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
  assignedAreas?: Array<{
    _id: string;
    name: string;
  }>;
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
    tower?: string | {
      _id: string;
      name: string;
    };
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
  role: 'accountant';
  status?: 'active' | 'inactive';
  canMakeReset?: boolean;
  canHandleExchangeRate?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Statistics {
  basic: {
    areas: number;
    towers: number;
    agents: {
      all: number;
      activeAgents: number;
      notActiveAgents: number;
    };
    subscribers: {
      all: number;
      activeSubscribers: number;
      suspendedSubscribers: number;
    };
    accountants: {
      all: number;
      activeAccountants: number;
      notActiveAccountants: number;
    };
    plans: {
      all: number;
      activePlans: number;
      notActiveplans: number;
    };
  };
  financialStats: {
    paymentStatistics: {
      allTime: {
        totalAmountUSD: number;
        totalAmountLocal: number;
        count: number;
      };
      overdueSubscribers: number;
    };
    summary: {
      monthlyRevenueUSD: number;
      monthlyRevenueLocal: number;
      overdueSubscribers: number;
    };
  };
  exchangeRate?: number;
}

/**
 * Query Summary Response - from /api/v1/query/summary
 * Unified statistics endpoint for Admin and Accountant dashboards
 */
export interface QuerySummary {
  areas: { total: number };
  towers: { total: number };
  agents: {
    total: number;
    active: number;
    inactive: number;
  };
  subscribers: {
    total: number;
    active: number;
    inactive: number;
    unpaid: number;
  };
  accountants: {
    total: number;
    active: number;
    inactive: number;
  };
  plans: {
    total: number;
    active: number;
    inactive: number;
  };
  exchangeRate: {
    new: number;
    old: number;
  };
  financialStats: {
    today: {
      amountUSD: number;
      amountLocal: number;
      count: number;
    };
    thisWeek: {
      amountUSD: number;
      amountLocal: number;
      count: number;
    };
    thisMonth: {
      amountUSD: number;
      amountLocal: number;
      count: number;
    };
    thisYear: {
      amountUSD: number;
      amountLocal: number;
      count: number;
    };
    all: {
      amountUSD: number;
      amountLocal: number;
      count: number;
    };
    paymentStats: {
      all: { amountUSD: number; amountLocal: number };
      settled: { amountUSD: number; amountLocal: number };
      unsettled: { amountUSD: number; amountLocal: number };
    };
  };
}

/**
 * Get system summary statistics (for Admin and Accountant dashboards)
 * Uses the unified /query/summary endpoint
 */
export const getQuerySummary = async (): Promise<ApiResponse<QuerySummary>> => {
  const response = await client.get<ApiResponse<QuerySummary>>('/query/summary');
  return response.data;
};

/**
 * Get statistics (legacy - use getQuerySummary instead)
 * @deprecated Use getQuerySummary for unified statistics
 */
export const getStatistics = async (): Promise<ApiResponse<Statistics>> => {
  const response = await client.get<ApiResponse<Statistics>>('/admin/statistics');
  return response.data;
};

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
  data: { name?: string; phone?: string; password?: string; commissionRate?: number }
): Promise<ApiResponse<Agent>> => {
  const response = await client.put<ApiResponse<Agent>>(`/admin/agents/${id}`, data);
  return response.data;
};

/**
 * Get user by ID (agent or accountant)
 */
export const getUserById = async (id: string): Promise<ApiResponse<any>> => {
  const response = await client.get<ApiResponse<any>>(`/admin/users/${id}`);
  return response.data;
};

/**
 * Update user (phone and password only)
 */
export const updateUser = async (
  id: string,
  data: { phone?: string; password?: string }
): Promise<ApiResponse<any>> => {
  const response = await client.put<ApiResponse<any>>(`/admin/users/${id}`, data);
  return response.data;
};

/**
 * Update user status (toggle active/inactive)
 */
export const updateUserStatus = async (id: string): Promise<ApiResponse<any>> => {
  const response = await client.put<ApiResponse<any>>(`/admin/users/${id}/status`, {});
  return response.data;
};

/**
 * Get poor agents (agents without assigned areas)
 */
export const getPoorAgents = async (page: number = 1): Promise<ApiResponse<Agent[]>> => {
  const response = await client.get<ApiResponse<Agent[]>>(`/admin/agents/poor?page=${page}`);
  return response.data;
};

/**
 * Toggle agent canViewTowers permission
 */
export const toggleAgentCanViewTowers = async (id: string): Promise<ApiResponse<Agent>> => {
  const response = await client.put<ApiResponse<Agent>>(`/admin/agents/canViewTowers/${id}`, {});
  return response.data;
};

/**
 * Get all accountants
 * Note: This endpoint returns an array directly (not paginated)
 */
export const getAccountants = async (): Promise<ApiResponse<Accountant[]>> => {
  const response = await client.get<ApiResponse<Accountant[]>>('/admin/accountants');
  return response.data;
};

/**
 * Create accountant
 */
export const createAccountant = async (data: {
  name: string;
  phone: string;
  password: string;
}): Promise<ApiResponse<Accountant>> => {
  const response = await client.post<ApiResponse<Accountant>>('/admin/accountants', data);
  return response.data;
};

/**
 * Toggle canMakeReset for accountant
 */
export const toggleAccountantMakeReset = async (id: string): Promise<ApiResponse<Accountant>> => {
  const response = await client.put<ApiResponse<Accountant>>(`/admin/accountants/makeReset/${id}`);
  return response.data;
};

/**
 * Toggle canHandleExchangeRate for accountant
 */
export const toggleAccountantHandleExchangeRate = async (id: string): Promise<ApiResponse<Accountant>> => {
  const response = await client.put<ApiResponse<Accountant>>(`/admin/accountants/handleExchangeRate/${id}`);
  return response.data;
};

/**
 * Delete agent
 * WARNING: This endpoint does NOT exist on the server!
 * This function will fail if called. Server needs to implement DELETE /admin/agents/:id
 */
export const deleteAgent = async (id: string): Promise<void> => {
  console.warn('⚠️ deleteAgent: This endpoint is NOT implemented on the server');
  throw new Error('هذه الخاصية غير مدعومة حالياً - لا يمكن حذف الوكيل');
  // await client.delete(`/admin/agents/${id}`);
};

/**
 * Delete accountant
 * WARNING: This endpoint does NOT exist on the server!
 * This function will fail if called. Server needs to implement DELETE /admin/accountants/:id
 */
export const deleteAccountant = async (id: string): Promise<void> => {
  console.warn('⚠️ deleteAccountant: This endpoint is NOT implemented on the server');
  throw new Error('هذه الخاصية غير مدعومة حالياً - لا يمكن حذف المحاسب');
  // await client.delete(`/admin/accountants/${id}`);
};
