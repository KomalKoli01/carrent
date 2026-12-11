import { API_ENDPOINTS, SEED_MODE } from '../config/runtime.js';
import { apiRequest } from './apiClient.js';

const STORAGE_KEY = 'Safar_favourites';

function readSeedFavourites() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value.map(String) : [];
  } catch {
    return [];
  }
}

function normalizeIds(response) {
  const value = response?.data ?? response;
  if (!Array.isArray(value)) return [];
  return value.map(item => String(typeof item === 'object' ? item.vehicleId ?? item.carId ?? item.id ?? '' : item)).filter(Boolean);
}

export async function listFavourites() {
  if (SEED_MODE) return { data: readSeedFavourites(), source: 'seed' };
  return { data: normalizeIds(await apiRequest(API_ENDPOINTS.favourites)), source: 'api' };
}

export async function addFavourite(id) {
  const vehicleId = String(id);
  if (SEED_MODE) {
    const next = [...new Set([...readSeedFavourites(), vehicleId])];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { data: next, source: 'seed' };
  }
  const response = await apiRequest(API_ENDPOINTS.favourites, { method: 'POST', body: { vehicleId } });
  return { data: response?.data || response, source: 'api' };
}

export async function removeFavourite(id) {
  const vehicleId = String(id);
  if (SEED_MODE) {
    const next = readSeedFavourites().filter(savedId => savedId !== vehicleId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return { data: next, source: 'seed' };
  }
  const response = await apiRequest(`${API_ENDPOINTS.favourites}/${encodeURIComponent(vehicleId)}`, { method: 'DELETE' });
  return { data: response?.data || response, source: 'api' };
}
