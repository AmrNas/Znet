import client from './client';
import { ApiResponse } from './auth';
import { Section } from './towers';

export type { Section };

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

/**
 * Delete section
 * WARNING: This endpoint does NOT exist on the server!
 * This function will fail if called. Server needs to implement DELETE /admin/sections/:id
 */
export const deleteSection = async (id: string): Promise<void> => {
  console.warn('⚠️ deleteSection: This endpoint is NOT implemented on the server');
  throw new Error('هذه الخاصية غير مدعومة حالياً - لا يمكن حذف القسم');
  // await client.delete(`/admin/sections/${id}`);
};
