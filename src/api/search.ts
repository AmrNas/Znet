/**
 * Search APIs
 */
import client from './client';
import { ApiResponse } from './auth';
import { Subscriber } from './subscribers';
import { Agent } from './admin';
import { Area } from './areas';
import { Plan } from './plans';
import { Tower } from './towers';

/**
 * Search subscribers
 */
export const searchSubscribers = async (query: Record<string, any>): Promise<ApiResponse<Subscriber[]>> => {
  const params = new URLSearchParams();
  
  Object.keys(query).forEach((key) => {
    if (query[key] !== undefined && query[key] !== null && query[key] !== '') {
      params.append(key, String(query[key]));
    }
  });
  
  const response = await client.get<ApiResponse<Subscriber[]>>(
    `/search/subscribers?${params.toString()}`
  );
  return response.data;
};

/**
 * Search agents
 */
export const searchAgents = async (query: Record<string, any>): Promise<ApiResponse<Agent[]>> => {
  const params = new URLSearchParams();
  
  Object.keys(query).forEach((key) => {
    if (query[key] !== undefined && query[key] !== null && query[key] !== '') {
      params.append(key, String(query[key]));
    }
  });
  
  const response = await client.get<ApiResponse<Agent[]>>(
    `/search/agents?${params.toString()}`
  );
  return response.data;
};

/**
 * Search areas
 */
export const searchAreas = async (query: Record<string, any>): Promise<ApiResponse<Area[]>> => {
  const params = new URLSearchParams();
  
  Object.keys(query).forEach((key) => {
    if (query[key] !== undefined && query[key] !== null && query[key] !== '') {
      params.append(key, String(query[key]));
    }
  });
  
  const response = await client.get<ApiResponse<Area[]>>(
    `/search/areas?${params.toString()}`
  );
  return response.data;
};

/**
 * Search plans
 */
export const searchPlans = async (query: Record<string, any>): Promise<ApiResponse<Plan[]>> => {
  const params = new URLSearchParams();
  
  Object.keys(query).forEach((key) => {
    if (query[key] !== undefined && query[key] !== null && query[key] !== '') {
      params.append(key, String(query[key]));
    }
  });
  
  const response = await client.get<ApiResponse<Plan[]>>(
    `/search/plans?${params.toString()}`
  );
  return response.data;
};

/**
 * Search towers
 */
export const searchTowers = async (query: Record<string, any>): Promise<ApiResponse<Tower[]>> => {
  const params = new URLSearchParams();
  
  Object.keys(query).forEach((key) => {
    if (query[key] !== undefined && query[key] !== null && query[key] !== '') {
      params.append(key, String(query[key]));
    }
  });
  
  const response = await client.get<ApiResponse<Tower[]>>(
    `/search/towers?${params.toString()}`
  );
  return response.data;
};

