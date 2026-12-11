import { API_ENDPOINTS, SEED_MODE } from '../config/runtime.js';
import { apiRequest } from './apiClient.js';

const BOOKINGS_KEY = 'Safar_bookings';

function readSeedPayments() {
  try {
    const bookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
    return Array.isArray(bookings)
      ? bookings.filter(booking => booking.status !== 'Cancelled').map(booking => ({
          id: booking.id,
          carId: booking.carId,
          amount: booking.total,
          status: 'Demo',
        }))
      : [];
  } catch {
    return [];
  }
}

export async function listPayments() {
  if (SEED_MODE) return { data: readSeedPayments(), source: 'seed' };
  const response = await apiRequest(API_ENDPOINTS.payments);
  const data = Array.isArray(response) ? response : response?.data;
  return { data: Array.isArray(data) ? data : [], source: 'api' };
}
