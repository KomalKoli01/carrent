import { API_ENDPOINTS } from '../config/runtime.js';
import { apiRequest, setAccessToken } from './apiClient.js';

function normalizeAuth(response) {
  const data = response?.data || response;
  if (data?.accessToken || data?.token) setAccessToken(data.accessToken || data.token);
  if (!data?.user) throw new Error('The backend response did not include a user.');
  return data.user;
}
export async function signIn({ identity, password, role = 'customer' }) {
  const path = role === 'admin' ? API_ENDPOINTS.adminLogin : role === 'driver' ? API_ENDPOINTS.driverLogin : API_ENDPOINTS.login;
  return normalizeAuth(await apiRequest(path, { method: 'POST', body: { identity, password } }));
}
export async function registerUser(fields) {
  return normalizeAuth(await apiRequest(API_ENDPOINTS.register, { method: 'POST', body: fields }));
}

export async function signOut() {
  try {
    return await apiRequest(API_ENDPOINTS.logout, { method: 'POST' });
  } finally {
    setAccessToken(null);
  }
}

export async function requestPasswordReset(email) {
  return apiRequest(API_ENDPOINTS.passwordReset, { method: 'POST', body: { email } });
}
