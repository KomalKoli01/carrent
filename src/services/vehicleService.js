import { API_ENDPOINTS, SEED_MODE } from '../config/runtime.js';
import { SEED_CARS } from '../data/cars.js';
import { ApiError, apiRequest } from './apiClient.js';

function normalizeVehicle(car) {
  if (!car || typeof car !== 'object' || car.id == null) return null;
  return {
    ...car,
    id: String(car.id),
    name: String(car.name || 'Car'),
    brand: String(car.brand || ''),
    category: String(car.category || 'Vehicle'),
    rate: Number(car.rate) || 0,
    fuel: String(car.fuel || 'Not specified'),
    transmission: String(car.transmission || 'Not specified'),
    seats: Number(car.seats) || 0,
    deposit: Number(car.deposit) || 0,
    city: String(car.city || ''),
    description: String(car.description || ''),
    features: Array.isArray(car.features) ? car.features.map(String) : [],
  };
}

export async function listVehicles() {
  if (SEED_MODE) {
    return { data: SEED_CARS.map(car => ({ ...car, features: [...car.features] })), source: 'seed' };
  }
  const response = await apiRequest(API_ENDPOINTS.vehicles);
  const data = Array.isArray(response) ? response : response?.data;
  if (!Array.isArray(data)) {
    throw new ApiError('The backend returned an invalid vehicle list.', { code: 'INVALID_RESPONSE' });
  }
  return { data: data.map(normalizeVehicle).filter(Boolean), source: 'api' };
}

export async function getVehicle(id) {
  if (SEED_MODE) return SEED_CARS.find(car => car.id === id) || null;
  const response = await apiRequest(`${API_ENDPOINTS.vehicles}/${encodeURIComponent(id)}`);
  return normalizeVehicle(response?.data || response);
}
