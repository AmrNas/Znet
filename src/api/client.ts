/**
 * Axios Client Configuration
 */
import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_CONFIG } from './config';

const client: AxiosInstance = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  // Allow cleartext traffic for HTTP connections
  validateStatus: (status) => status < 500, // Don't throw on 4xx errors
});

// Request Interceptor - Debugging and Add Token
client.interceptors.request.use(
  async (config) => {
    // Log request for debugging
    // console.log('🌐 API Request:', config.method?.toUpperCase(), config.baseURL + config.url);
    // console.log('🌐 Full URL:', config.baseURL + config.url);

    // Add token if available
    try {
      const token = await AsyncStorage.getItem('token');
      // Validate token before using
      if (token && token !== 'null' && token !== 'undefined') {
        config.headers.Authorization = `Bearer ${token}`;
        // console.log('🔐 Token added to request');
      } else {
        // console.log('⚠️ No valid token found');
      }
    } catch (error) {
      console.error('Error getting token:', error);
    }
    return config;
  },
  (error: AxiosError) => {
    console.error('🔴 Request Error:', error);
    return Promise.reject(error);
  }
);

// Response Interceptor - Handle Errors
client.interceptors.response.use(
  (response) => {
    // Check if response indicates an error (success: false)
    if (response.data && typeof response.data === 'object' && response.data.success === false) {
      // Extract error code and message from response data
      const errorData = response.data as any;
      const apiError = new Error(errorData.message || 'حدث خطأ');
      (apiError as any).response = {
        ...response,
        data: errorData,
      };
      (apiError as any).code = errorData.code || 'API_ERROR';
      return Promise.reject(apiError);
    }

    // console.log('✅ API Response:', response.status, response.config.url);
    return response;
  },
  async (error: AxiosError) => {
    // Extract error code from response data if available
    const errorCode = (error.response?.data as any)?.code;
    const statusCode = error.response?.status;

    console.error('🔴 API Error:', statusCode, errorCode, error.config?.url);

    // Attach error code to error object for easier access
    if (errorCode && !error.code) {
      (error as any).code = errorCode;
    }

    // Handle token errors - clear storage and prepare for redirect
    if (errorCode === 'TOKEN_EXPIRED' || errorCode === 'INVALID_TOKEN' ||
      (statusCode === 401 && (errorCode === 'AUTH_NOT_AUTHENTICATED' || errorCode === 'AUTH_NO_TOKEN'))) {
      try {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        // Navigation will be handled by the app based on auth state change
        console.log('🔐 Cleared auth storage due to token error');
      } catch (storageError) {
        console.error('Error clearing storage:', storageError);
      }
    }

    // Improve network error messages with detailed logging
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error') || error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      console.error('🔴 Network Connection Error Details:', {
        code: error.code,
        message: error.message,
        baseURL: error.config?.baseURL,
        fullURL: error.config?.baseURL + error.config?.url,
        url: error.config?.url,
        method: error.config?.method,
        stack: error.stack,
      });

      // More detailed error message
      let errorMessage = 'خطأ في الاتصال بالشبكة. يرجى التحقق من اتصالك بالإنترنت';
      if (error.code === 'ECONNREFUSED') {
        errorMessage = 'لا يمكن الاتصال بالسيرفر. يرجى التحقق من أن السيرفر يعمل';
      } else if (error.code === 'ETIMEDOUT') {
        errorMessage = 'انتهت مهلة الاتصال. يرجى المحاولة مرة أخرى';
      } else if (error.code === 'ENOTFOUND') {
        errorMessage = 'لا يمكن العثور على السيرفر. يرجى التحقق من عنوان السيرفر';
      }

      const networkError = new Error(errorMessage);
      (networkError as any).code = 'NETWORK_ERROR';
      (networkError as any).originalError = {
        code: error.code,
        message: error.message,
        baseURL: error.config?.baseURL,
        fullURL: error.config?.baseURL + error.config?.url,
      };
      return Promise.reject(networkError);
    }

    return Promise.reject(error);
  }
);

export default client;
