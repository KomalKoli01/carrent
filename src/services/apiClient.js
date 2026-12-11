import { API_BASE_URL, API_TIMEOUT_MS } from '../config/runtime.js';

let accessToken = null;

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'API_ERROR', details = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function setAccessToken(token) {
  accessToken = token || null;
}

export async function apiRequest(path, { method = 'GET', body, headers: extraHeaders = {}, timeoutMs = API_TIMEOUT_MS, signal } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError('Backend URL is not configured. Set VITE_API_BASE_URL to use backend mode.', { code: 'API_NOT_CONFIGURED' });
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const abortFromCaller = () => controller.abort(signal?.reason);
  if (signal?.aborted) abortFromCaller();
  else signal?.addEventListener('abort', abortFromCaller, { once: true });

  const headers = new Headers(extraHeaders);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  let payload = body;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const isBlob = typeof Blob !== 'undefined' && body instanceof Blob;
  if (body !== undefined && !isFormData && typeof body !== 'string' && !isBlob) {
    if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
    payload = JSON.stringify(body);
  }
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  try {
    const url = API_BASE_URL + (path.startsWith('/') ? path : `/${path}`);
    const response = await fetch(url, {
      method,
      headers,
      body: payload,
      credentials: 'include',
      signal: controller.signal,
    });
    const text = await response.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); }
      catch { data = { message: text }; }
    }
    if (response.status === 401) {
      accessToken = null;
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('safar:session-expired'));
      throw new ApiError(data?.message || 'Your session has expired. Please sign in again.', {
        status: 401,
        code: 'UNAUTHORIZED',
        details: data,
      });
    }
    if (!response.ok) {
      throw new ApiError(data?.message || `Request failed (${response.status}).`, {
        status: response.status,
        code: data?.code || 'HTTP_ERROR',
        details: data,
      });
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (timedOut) throw new ApiError('The request timed out. Please try again.', { code: 'TIMEOUT' });
    if (signal?.aborted) throw new ApiError('The request was cancelled.', { code: 'REQUEST_ABORTED' });
    throw new ApiError('Could not reach the backend. Check its URL, availability, and CORS settings.', { code: 'NETWORK_ERROR' });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}
