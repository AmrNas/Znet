/**
 * Areas APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { extractArrayData, extractPaginationMetadata } from '../utils/apiResponse';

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
 * Get area details by ID (using the comprehensive getAreaById endpoint)
 * Includes fallback logic for when the server returns 500 (known bug with null agents)
 */
export const getAreaDetails = async (id: string): Promise<ApiResponse<any>> => {
  try {
    const response = await client.get<ApiResponse<any>>(`/admin/areas/${id}`);
    return response.data;
  } catch (error: any) {
    // Check if it's the known backend 500 error
    if (error.response?.status === 500) {
      console.log('⚠️ AreaDetails API failed (500), attempting frontend reconstruction fallback...');

      try {
        // Fallback 1: Get basic area info via query system (safe from the .select() crash)
        const areaSearch = await client.post<ApiResponse<any>>('/query/search/areas', {
          filters: { _id: id }
        });

        // Extract area from query results
        const areas = areaSearch.data?.data?.data || areaSearch.data?.data || [];
        const area = Array.isArray(areas) ? areas.find((a: any) => a._id === id) : areas;

        if (!area) throw new Error('Area not found in fallback search');

        // Fallback 2: Get towers associated with this area
        const towersSearch = await client.post<ApiResponse<any>>('/query/search/towers', {
          filters: { area: id }
        });
        const towers = towersSearch.data?.data?.data || towersSearch.data?.data || [];

        // Construct simplified details response
        return {
          success: true,
          code: 'SUCCESS',
          message: 'Retrieved via fallback (Limited Data)',
          data: {
            area: area,
            towers: towers,
            // Reconstruct basic statistics
            statistics: {
              towers: towers.length,
              sections: towers.reduce((acc: number, t: any) => acc + (t.sections?.length || 0), 0),
              subscribers: 0, // Cannot easily get count without agent/towers breakdown
              freeSubscribers: 0,
              activePayments: 0,
              pendingSettlements: 0
            },
            financials: {
              totalCollected: 0,
              pendingAmount: 0
            },
            isFallback: true
          }
        };
      } catch (fallbackError) {
        console.error('❌ Fallback reconstruction failed:', fallbackError);
        throw error; // Throw original 500 if fallback also fails
      }
    }
    throw error;
  }
};

/**
 * Get area basic info by ID
 * Note: Keeping this for backward compatibility if used elsewhere, 
 * but updating it to use the direct endpoint which now exists.
 */
export const getArea = async (id: string): Promise<ApiResponse<Area>> => {
  const response = await client.get<ApiResponse<Area>>(`/admin/areas/${id}`);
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

/**
 * Delete area
 * WARNING: This endpoint does NOT exist on the server!
 * This function will fail if called. Server needs to implement DELETE /admin/areas/:id
 */
export const deleteArea = async (id: string): Promise<void> => {
  await client.delete(`/admin/areas/${id}`);
};
