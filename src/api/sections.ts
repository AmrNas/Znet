/**
 * Sections APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { Section } from './towers';

/**
 * Get all sections
 */
export const getSections = async (): Promise<ApiResponse<Section[]>> => {
  const response = await client.get<ApiResponse<Section[]>>('/admin/sections');
  return response.data;
};

/**
 * Update section
 */
export const updateSection = async (
  id: string,
  data: { name?: string; capacity?: number }
): Promise<ApiResponse<Section>> => {
  const response = await client.put<ApiResponse<Section>>(`/admin/sections/${id}`, data);
  return response.data;
};

