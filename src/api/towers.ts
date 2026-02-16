/**
 * Towers APIs
 */
import client from './client';
import { ApiResponse } from './auth';

export interface Section {
  _id: string;
  name: string;
  capacity?: number;
  tower: string | {
    _id: string;
    name: string;
    capacity?: number;
    area?: {
      _id: string;
      name: string;
      day?: number;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface Tower {
  _id: string;
  name: string;
  capacity?: number;
  sections?: Section[];
  area?: {
    _id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Get all towers
 * Note: API has typo "towres" instead of "towers"
 */
export const getTowers = async (page: number = 1): Promise<ApiResponse<Tower[]>> => {
  const response = await client.get<ApiResponse<Tower[]>>(`/admin/towers?page=${page}`);
  return response.data;
};

/**
 * Get tower by ID
 */
export const getTower = async (id: string): Promise<ApiResponse<Tower>> => {
  const response = await client.get<ApiResponse<Tower>>(`/admin/towers/${id}`);
  return response.data;
};

/**
 * Create tower
 */
export const createTower = async (data: {
  name: string;
  area: string;
  capacity?: number;
}): Promise<ApiResponse<Tower>> => {
  const response = await client.post<ApiResponse<Tower>>('/admin/towers', data);
  return response.data;
};

/**
 * Update tower
 */
export const updateTower = async (
  id: string,
  data: { name?: string; capacity?: number }
): Promise<ApiResponse<Tower>> => {
  const response = await client.put<ApiResponse<Tower>>(`/admin/towers/${id}`, data);
  return response.data;
};

/**
 * Add section to tower
 */
export const addSectionToTower = async (
  towerId: string,
  sectionData: { name: string; capacity: number }
): Promise<ApiResponse<Tower>> => {
  const response = await client.put<ApiResponse<Tower>>(
    `/admin/towers/${towerId}/sections`,
    sectionData
  );
  return response.data;
};

/**
 * Delete tower
 */
export const deleteTower = async (id: string): Promise<void> => {
  await client.delete(`/admin/towers/${id}`);
};

