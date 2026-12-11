import { API_ENDPOINTS, SEED_MODE } from '../config/runtime.js';
import { apiRequest } from './apiClient.js';

export async function getProfile() {
  if (SEED_MODE) return { data: null, source: 'seed' };
  const response = await apiRequest(API_ENDPOINTS.profile);
  return { data: response?.data || response, source: 'api' };
}
export async function updateProfile(profile) {
  if (SEED_MODE) return { data: profile, source: 'seed' };
  const response = await apiRequest(API_ENDPOINTS.profile, { method: 'PATCH', body: profile });
  return { data: response?.data || response, source: 'api' };
}
