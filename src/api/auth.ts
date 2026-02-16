/**
 * Authentication API
 */
import client from './client';

export interface LoginRequest {
  phone: string;
  password: string;
}

export interface User {
  _id: string;
  name: string;
  phone: string;
  role: 'admin' | 'agent' | 'accountant';
  email?: string;
  // Agent-specific fields
  currentBalance?: number;
  commissionRate?: number;
  totalCollected?: number;
  canViewTowers?: boolean;
  score?: number;
  // Accountant-specific fields
  canHandleExchangeRate?: boolean;
  canMakeReset?: boolean;
}

export interface LoginResponse {
  success: boolean;
  code: string;
  message: string;
  data: {
    user: User;
    accessToken: string; // API returns accessToken, not token
    token?: string; // Fallback
  };
  timestamp?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  code: string;
  message: string;
  data: T;
}

/**
 * Login
 */
export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  // console.log('🔵 Login attempt with phone:', credentials.phone);
  // console.log('🔵 API Base URL:', process.env.EXPO_PUBLIC_API_URL || 'http://45.9.61.216/api/v1');

  try {
    const response = await client.post<LoginResponse>('/auth/login', credentials);
    // console.log('🟢 Login successful');
    return response.data;
  } catch (error: any) {
    console.error('🔴 Login error:', error);
    console.error('🔴 Error code:', error.code);
    console.error('🔴 Error message:', error.message);
    console.error('🔴 Error response:', error.response?.data);
    console.error('🔴 Error request URL:', error.config?.url);
    console.error('🔴 Error request baseURL:', error.config?.baseURL);
    throw error;
  }
};

/**
 * Logout
 */
export const logout = async (): Promise<void> => {
  await client.post('/auth/logout');
};

/**
 * Get current user
 */
export const getMe = async (): Promise<ApiResponse<User>> => {
  const response = await client.get<ApiResponse<User>>('/auth/me');
  return response.data;
};

/**
 * Update current user profile
 * Note: This endpoint may not exist yet. If it doesn't, we'll use admin/user/:id for admin users
 */
export const updateProfile = async (data: {
  name?: string;
  phone?: string;
  email?: string;
}): Promise<ApiResponse<User>> => {
  // Use /auth/profile endpoint for updating profile
  const response = await client.put<ApiResponse<User>>('/auth/profile', data);
  return response.data;
};

