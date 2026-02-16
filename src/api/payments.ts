/**
 * Payments APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Payment {
  _id: string;
  subscriber: {
    _id: string;
    name: string;
    phone: string;
  };
  agent: {
    _id: string;
    name: string;
  };
  amount: number; // amountUSD - for backward compatibility
  amountUSD?: number; // Dollar amount
  amountLocal?: number; // New SP (amountUSD * exchangeRate)
  oldAmountLocal?: number; // Old SP (amountUSD * exchangeRate * 100)
  exchangeRate?: number; // Exchange rate used for this payment
  currency: string;
  status: 'pending' | 'completed' | 'cancelled';
  settled?: boolean; // Whether payment is settled
  updatedPlan?: boolean; // Whether plan was updated with this payment
  paymentDate?: string;
  createdAt: string;
}

/**
 * Get all payments (Admin)
 * Uses /admin/payments endpoint with pagination and filters
 * Filters: area, settled (0|1), updatedPlan (0|1)
 */
export const getPayments = async (page: number = 1, filters?: Record<string, any>): Promise<ApiResponse<Payment[]>> => {
  const params = new URLSearchParams();

  // Add pagination
  params.append('page', page.toString());

  // Add area filter if provided
  if (filters?.area) {
    params.append('area', filters.area);
  }

  // Add settled filter (0 or 1)
  if (filters?.settled !== undefined) {
    params.append('settled', filters.settled ? '1' : '0');
  }

  // Add updatedPlan filter (0 or 1)
  if (filters?.updatedPlan !== undefined) {
    params.append('updatedPlan', filters.updatedPlan ? '1' : '0');
  }

  // Call admin payments endpoint
  const response = await client.get<ApiResponse<{
    data: Payment[];
    total: number;
    page: number;
    pages: number;
    isNext: boolean;
    isPrevious: boolean;
  }>>(`/admin/payments?${params.toString()}`);

  // Server returns: { success, code, message, data: { total, page, pages, isNext, isPrevious, data: [...] } }
  const paginatedData = response.data?.data;
  const paymentsArray = Array.isArray(paginatedData?.data) ? paginatedData.data : [];

  // Transform payments to match Payment interface
  const transformedPayments: Payment[] = paymentsArray.map((p: any) => {
    const amountUSD = p.amountUSD || p.amount || 0;
    const exchangeRate = p.exchangeRate || 0;
    const amountLocal = p.amountLocal !== undefined ? p.amountLocal : (amountUSD * exchangeRate);
    const oldAmountLocal = p.oldAmountLocal !== undefined ? p.oldAmountLocal : (amountUSD * exchangeRate * 100);

    return {
      _id: p._id || '',
      subscriber: {
        _id: p.subscriber?._id?.toString() || '',
        name: p.subscriber?.name || '',
        phone: p.subscriber?.phone || '',
      },
      agent: {
        _id: p.agent?._id?.toString() || '',
        name: p.agent?.name || '',
      },
      amount: amountUSD, // For backward compatibility
      amountUSD,
      amountLocal,
      oldAmountLocal,
      exchangeRate,
      currency: 'USD',
      status: p.settled === true ? 'completed' : 'pending',
      paymentDate: p.paymentDate || p.createdAt || new Date().toISOString(),
      createdAt: p.createdAt || new Date().toISOString(),
    };
  });

  // Return paginated response from server
  return {
    success: true,
    message: 'Get All Payments Successfully',
    data: {
      data: transformedPayments,
      total: paginatedData?.total || transformedPayments.length,
      page: paginatedData?.page || page,
      pages: paginatedData?.pages || 1,
      isNext: paginatedData?.isNext || false,
      isPrevious: paginatedData?.isPrevious || false,
    },
  } as any;
};

/**
 * Get agent's payments
 * Uses GET /api/v1/agents/payments endpoint
 * Supports two response formats:
 * 1. AgentSettlement format: { data: { payments: [...], ... } }
 * 2. Direct Payment[] format: { data: { docs: [...] } } or { data: { data: [...] } }
 */
export const getAgentPayments = async (page: number = 1): Promise<ApiResponse<Payment[]>> => {
  try {
    // Call the official agent payments endpoint: GET /api/v1/agents/payments
    const response = await client.get<ApiResponse<any>>(`/agents/payments?page=${page}`);

    // Check if response is successful
    if (!response.data || response.data.success === false) {
      throw new Error(response.data?.message || 'Failed to fetch payments');
    }

    const responseData = response.data?.data;

    // Helper function to transform payment object
    const transformPayment = (p: any): Payment => {
      const amountUSD = p.amountUSD || p.amount || 0;
      const exchangeRate = p.exchangeRate || 0;
      const amountLocal = p.amountLocal !== undefined ? p.amountLocal : (amountUSD * exchangeRate);
      const oldAmountLocal = p.oldAmountLocal !== undefined ? p.oldAmountLocal : (amountUSD * exchangeRate * 100);

      return {
        _id: p._id?.toString() || '',
        subscriber: {
          _id: p.subscriber?._id?.toString() || '',
          name: p.subscriber?.name || '',
          phone: p.subscriber?.phone || '',
        },
        agent: {
          _id: p.agent?._id?.toString() || p.agent?.toString() || '',
          name: p.agent?.name || '',
        },
        amount: amountUSD,
        amountUSD,
        amountLocal,
        oldAmountLocal,
        exchangeRate,
        currency: 'USD',
        status: p.settled === true ? 'completed' : 'pending',
        paymentDate: p.paymentDate || p.createdAt || new Date().toISOString(),
        createdAt: p.createdAt || new Date().toISOString(),
      };
    };

    // Handle different response formats
    let payments: Payment[] = [];
    let total = 0;
    let totalPages = 1;

    if (responseData && typeof responseData === 'object') {
      // 1. AgentSettlement format: { _id: "...", payments: [...], ... }
      if ('payments' in responseData && Array.isArray(responseData.payments)) {
        const allPayments = responseData.payments.map(transformPayment);
        total = allPayments.length;
        const limit = 20;
        const startIndex = (page - 1) * limit;
        payments = allPayments.slice(startIndex, startIndex + limit);
        totalPages = Math.ceil(total / limit);
      }
      // 2. Direct Paginated format: { docs: [...] } or { data: [...] }
      else if (Array.isArray(responseData.docs) || Array.isArray(responseData.data)) {
        const docs = responseData.docs || responseData.data;
        payments = docs.map(transformPayment);
        total = responseData.total || payments.length;
        totalPages = responseData.pages || 1;
      }
      // 3. Direct Array format
      else if (Array.isArray(responseData)) {
        payments = responseData.map(transformPayment);
        total = payments.length;
        totalPages = 1;
      }
    }

    return {
      success: true,
      message: 'Get Agent Payments Successfully',
      data: {
        data: payments,
        total,
        page,
        pages: totalPages,
        isNext: page < totalPages,
        isPrevious: page > 1,
      },
    } as any;
  } catch (error: any) {
    console.error('🔴 getAgentPayments error:', error);
    throw error;
  }
};

/**
 * Create payment (Agent)
 * @param subscriberId - The subscriber ID
 * @param data - Payment data including paidMonths and optional planId
 */
export const createPayment = async (
  subscriberId: string,
  data: {
    paidMonths: number;
    planId?: string;
  }
): Promise<ApiResponse<Payment>> => {
  // Server expects: POST /agents/payments/:subscriber?plan=:planId
  // The planId should be sent as query parameter, not in URL path
  let url = `/agents/payments/${subscriberId}`;

  // Add planId as query parameter if provided
  if (data.planId && data.planId.trim() !== '') {
    url += `?plan=${data.planId}`;
  }

  const response = await client.post<ApiResponse<Payment>>(
    url,
    { paidMonths: data.paidMonths }
  );
  return response.data;
};

/**
 * Delete payment (Admin)
 * @param id - Payment ID
 */
export const deletePayment = async (id: string): Promise<ApiResponse<null>> => {
  const response = await client.delete<ApiResponse<null>>(`/admin/payments/${id}`);
  return response.data;
};

