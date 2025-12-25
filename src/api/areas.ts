/**
 * Areas APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Area {
  _id: string;
  name: string;
  assignedAgent?: {
    _id: string;
    name: string;
  };
  day?: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Get all areas
 */
export const getAreas = async (page: number = 1): Promise<ApiResponse<Area[]>> => {
  const response = await client.get<ApiResponse<Area[]>>(`/admin/areas?page=${page}`);
  return response.data;
};

/**
 * Create area
 */
export const createArea = async (data: {
  name: string;
  assignedAgent?: string;
  day?: number;
}): Promise<ApiResponse<Area>> => {
  const response = await client.post<ApiResponse<Area>>('/admin/areas', data);
  return response.data;
};

/**
 * Update area
 */
export const updateArea = async (
  id: string,
  data: { name?: string; assignedAgent?: string; day?: number }
): Promise<ApiResponse<Area>> => {
  const response = await client.put<ApiResponse<Area>>(`/admin/areas/${id}`, data);
  return response.data;
};

