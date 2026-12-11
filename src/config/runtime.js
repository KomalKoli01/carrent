const seedFlag = (import.meta.env.VITE_ENABLE_SEED_DATA || 'true').trim().toLowerCase();
const timeoutFromEnv = Number(import.meta.env.VITE_API_TIMEOUT_MS || 12000);

export const SEED_MODE = seedFlag !== 'false';
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const API_TIMEOUT_MS = Number.isFinite(timeoutFromEnv) && timeoutFromEnv > 0 ? timeoutFromEnv : 12000;

export const API_ENDPOINTS = Object.freeze({
  vehicles: '/vehicles',
  bookings: '/bookings',
  login: '/auth/login',
  adminLogin: '/auth/admin/login',
  driverLogin: '/auth/driver/login',
  logout: '/auth/logout',
  register: '/auth/register',
  passwordReset: '/auth/password-reset',
  profile: '/me',
  favourites: '/me/favourites',
  payments: '/me/payments',
});
