import { API_ENDPOINTS, SEED_MODE } from '../config/runtime.js';
import { apiRequest } from './apiClient.js';

const STORAGE_KEY = 'Safar_bookings';
const readSeedBookings = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } };
export async function listBookings() {
  if (SEED_MODE) return { data: readSeedBookings(), source: 'seed' };
  const response = await apiRequest(API_ENDPOINTS.bookings);
  const data = Array.isArray(response) ? response : response?.data;
  return { data: Array.isArray(data) ? data : [], source: 'api' };
}
export async function createBooking(booking) {
  if (SEED_MODE) { const next = [...readSeedBookings(), booking]; localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); return { data: booking, source: 'seed' }; }
  const response = await apiRequest(API_ENDPOINTS.bookings, { method: 'POST', body: booking });
  return { data: response?.data || response, source: 'api' };
}
export async function cancelBooking(id) {
  if (!SEED_MODE) return apiRequest(API_ENDPOINTS.bookings + '/' + encodeURIComponent(id), { method: 'DELETE' });
  const next = readSeedBookings().map(booking => booking.id === id ? { ...booking, status: 'Cancelled' } : booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return { data: next, source: 'seed' };
}
