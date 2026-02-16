/**
 * Search APIs - Using both legacy and new Query API
 */
import client from './client';
import { ApiResponse } from './auth';
import { Subscriber } from './subscribers';
import { Agent } from './admin';
import { Area } from './areas';
import { Plan } from './plans';
import { Tower, Section } from './towers';
import { Payment } from './payments';

// Search response with pagination
export interface SearchResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// User interface for search results
export interface SearchUser {
  _id: string;
  name: string;
  phone: string;
  role: 'admin' | 'agent' | 'accountant';
  status?: 'active' | 'inactive';
  createdAt?: string;
}

// Settlement interface for search results
export interface SearchSettlement {
  _id: string;
  agent: {
    _id: string;
    name: string;
  };
  totalCollected: number;
  commissionAmount: number;
  netToCompany: number;
  paymentReceived: boolean;
  createdAt: string;
}

// ============================================
// QUERY API FUNCTIONS
// ============================================

interface QueryOptions {
  page?: number;
  limit?: number;
}

interface QueryOrder {
  field: string;
  order: 'asc' | 'desc';
}

interface QueryBody {
  filters: Record<string, any>;
  sort?: QueryOrder;
  options: QueryOptions;
}

interface QuerySearchResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: {
    entity: string;
    data: T[];
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

/**
 * Generic query function for any entity using the Combined Query API
 * POST /api/v1/query/query/:entity
 */
export const queryEntity = async <T>(
  entity: string,
  filters: Record<string, any>,
  sort?: QueryOrder,
  page: number = 1,
  limit: number = 20
): Promise<SearchResponse<T>> => {
  const response = await client.post<QuerySearchResponse<T>>(
    `/query/query/${entity}`,
    {
      filters,
      sort,
      options: { page, limit }
    }
  );

  const result = response.data.data;

  return {
    success: response.data.success,
    code: response.data.code,
    message: response.data.message,
    data: result?.data || [],
    total: result?.total || 0,
    page: result?.page || page,
    limit: result?.limit || limit,
    pages: result?.pages || 0,
  };
};

/**
 * Search subscribers using Combined Query API
 */
export const searchSubscribers = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Subscriber>> => {
  return queryEntity<Subscriber>('subscribers', filters, sort, page, limit);
};

/**
 * Search agents using Combined Query API
 */
export const searchAgents = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Agent>> => {
  return queryEntity<Agent>('agents', filters, sort, page, limit);
};

/**
 * Search areas using Combined Query API
 */
export const searchAreas = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Area>> => {
  return queryEntity<Area>('areas', filters, sort, page, limit);
};

/**
 * Search plans using Combined Query API
 */
export const searchPlans = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Plan>> => {
  return queryEntity<Plan>('plans', filters, sort, page, limit);
};

/**
 * Search towers using Combined Query API
 */
export const searchTowers = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Tower>> => {
  return queryEntity<Tower>('towers', filters, sort, page, limit);
};

/**
 * Search free subscribers using Combined Query API
 */
export const searchFreeSubscribers = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Subscriber>> => {
  return queryEntity<Subscriber>('free-subscribers', filters, sort, page, limit);
};

/**
 * Search unpaid subscribers using Combined Query API
 */
export const searchUnpaidSubscribers = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Subscriber>> => {
  return queryEntity<Subscriber>('unpaid-subscribers', filters, sort, page, limit);
};

/**
 * Search sections using Combined Query API
 */
export const searchSections = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Section>> => {
  return queryEntity<Section>('sections', filters, sort, page, limit);
};

/**
 * Search users (admins, agents, accountants) using Combined Query API
 */
export const searchUsers = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<SearchUser>> => {
  return queryEntity<SearchUser>('users', filters, sort, page, limit);
};

/**
 * Search agent settlements using Combined Query API
 */
export const searchSettlements = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<SearchSettlement>> => {
  return queryEntity<SearchSettlement>('agent-settlements', filters, sort, page, limit);
};

/**
 * Search payments using Combined Query API
 */
export const searchPayments = async (
  filters: Record<string, any>,
  page: number = 1,
  limit: number = 20,
  sort?: QueryOrder
): Promise<SearchResponse<Payment>> => {
  return queryEntity<Payment>('payments', filters, sort, page, limit);
};
