/**
 * API Response Utilities
 * Handles extraction of data from API responses with support for:
 * - Paginated responses (with/without field selector)
 * - Direct arrays
 * - Single objects
 * - Field selector variations (docs, data, or direct array)
 */

/**
 * Extract array data from API response
 * Handles multiple response structures:
 * - Paginated: { data: { docs: [...] } } or { data: { data: [...] } }
 * - Direct array: { data: [...] }
 * - Field selector: { data: [...] } (array after field selection)
 */
export const extractArrayData = <T>(apiResponse: any): T[] => {
  // Handle null/undefined
  if (!apiResponse) {
    return [];
  }

  // Handle direct array (unlikely but possible)
  if (Array.isArray(apiResponse)) {
    return apiResponse;
  }

  // Handle response structure: { success: true, data: {...}, message: "..." }
  // The data field might be the array directly or contain nested structure
  if (!apiResponse.data) {
    return [];
  }

  const responseData = apiResponse.data;

  // If data is already an array, return it
  if (Array.isArray(responseData)) {
    return responseData;
  }

  // Handle paginated responses
  if (typeof responseData === 'object' && responseData !== null) {
    // Standard pagination: { docs: [...], total, page, pages }
    if (Array.isArray(responseData.docs)) {
      return responseData.docs;
    }

    // Field selector after pagination: { data: [...], total, page, pages }
    // OR: { data: { data: [...] }, total, page, pages } (double nested)
    if (Array.isArray(responseData.data)) {
      return responseData.data;
    }
    
    // Handle double nested: { data: { data: [...] } }
    if (responseData.data && typeof responseData.data === 'object' && !Array.isArray(responseData.data)) {
      if (Array.isArray(responseData.data.data)) {
        return responseData.data.data;
      }
      if (Array.isArray(responseData.data.docs)) {
        return responseData.data.docs;
      }
    }
  }

  return [];
};

/**
 * Extract single object from API response
 */
export const extractObjectData = <T>(apiResponse: any): T | null => {
  if (!apiResponse?.data) {
    return null;
  }

  const responseData = apiResponse.data;

  // If data is an object (not array), return it
  if (responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
    return responseData as T;
  }

  return null;
};

/**
 * Extract pagination metadata from API response
 */
export interface PaginationMetadata {
  total: number;
  page: number;
  pages: number;
  limit?: number;
}

export const extractPaginationMetadata = (apiResponse: any): PaginationMetadata | null => {
  if (!apiResponse?.data) {
    return null;
  }

  const responseData = apiResponse.data;

  // Handle paginated response structure
  if (typeof responseData === 'object' && !Array.isArray(responseData)) {
    const { total, page, pages, limit } = responseData;
    
    if (typeof total === 'number' && typeof page === 'number' && typeof pages === 'number') {
      return {
        total,
        page,
        pages,
        limit: typeof limit === 'number' ? limit : undefined,
      };
    }
  }

  return null;
};

/**
 * Check if response is paginated
 */
export const isPaginatedResponse = (apiResponse: any): boolean => {
  return extractPaginationMetadata(apiResponse) !== null;
};

