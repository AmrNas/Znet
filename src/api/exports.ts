/**
 * Export APIs - For downloading Excel files
 */
import client from './client';
import { ApiResponse } from './auth';

/**
 * Export payments as Excel file
 * @param filters - Optional filters: startDate, endDate, area
 */
export const exportPayments = async (
  filters?: {
    startDate?: string;
    endDate?: string;
    area?: string;
  }
): Promise<string | ArrayBuffer> => {
  const params = new URLSearchParams();
  
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }
  if (filters?.area) {
    params.append('area', filters.area);
  }
  
  const response = await client.get(`/exports/payments${params.toString() ? `?${params.toString()}` : ''}`, {
    responseType: 'arraybuffer', // Use arraybuffer for React Native
  });
  
  return response.data;
};

/**
 * Export payments by area as Excel file
 * @param areaId - Area ID
 * @param filters - Optional filters: startDate, endDate
 */
export const exportPaymentsByArea = async (
  areaId: string,
  filters?: {
    startDate?: string;
    endDate?: string;
  }
): Promise<string | ArrayBuffer> => {
  const params = new URLSearchParams();
  
  if (filters?.startDate) {
    params.append('startDate', filters.startDate);
  }
  if (filters?.endDate) {
    params.append('endDate', filters.endDate);
  }
  
  const response = await client.get(
    `/exports/payments/area/${areaId}${params.toString() ? `?${params.toString()}` : ''}`,
    {
      responseType: 'arraybuffer', // Use arraybuffer for React Native
    }
  );
  
  return response.data;
};

/**
 * Export subscribers as Excel file
 */
export const exportSubscribers = async (): Promise<string | ArrayBuffer> => {
  const response = await client.get('/exports/subscribers', {
    responseType: 'arraybuffer', // Use arraybuffer for React Native
  });
  
  return response.data;
};

/**
 * Export subscribers by area as Excel file
 * @param areaId - Area ID
 */
export const exportSubscribersByArea = async (areaId: string): Promise<string | ArrayBuffer> => {
  const response = await client.get(`/exports/subscribers/area/${areaId}`, {
    responseType: 'arraybuffer', // Use arraybuffer for React Native
  });
  
  return response.data;
};
