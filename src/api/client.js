const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';
const API_KEY = import.meta.env.VITE_BACKEND_API_KEY || '';

export class ApiError extends Error {
  constructor(message, status, payload = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

function buildHeaders(extraHeaders = {}, hasJsonBody = true) {
  const headers = { ...extraHeaders };
  if (hasJsonBody && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (API_KEY) {
    headers['X-API-Key'] = API_KEY;
  }
  const token = localStorage.getItem('token');
  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function parseResponse(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

async function refreshAccessTokenOnce() {
  const refreshToken = localStorage.getItem('refreshToken');
  if (!refreshToken) return null;

  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  const payload = await parseResponse(response);
  if (!response.ok) return null;

  const nextAccess = payload?.access_token;
  const nextRefresh = payload?.refresh_token;
  if (!nextAccess) return null;
  localStorage.setItem('token', nextAccess);
  if (nextRefresh) localStorage.setItem('refreshToken', nextRefresh);
  return nextAccess;
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', headers = {}, body, skipAuth = false } = options;
  const isFormData = body instanceof FormData;
  const normalizedHeaders = buildHeaders(headers, !isFormData);
  if (skipAuth) {
    delete normalizedHeaders.Authorization;
    // Login/forgot-password do not require the API key; omitting it avoids extra CORS
    // preflight requirements on misconfigured servers.
    delete normalizedHeaders['X-API-Key'];
  }
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: normalizedHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const payload = await parseResponse(response);
  if (
    response.status === 401 &&
    !skipAuth &&
    payload &&
    typeof payload === 'object' &&
    'detail' in payload &&
    (payload.detail === 'Invalid token' || payload.detail === 'Token revoked' || payload.detail === 'Invalid token type')
  ) {
    const refreshed = await refreshAccessTokenOnce();
    if (refreshed) {
      const retryHeaders = { ...normalizedHeaders, Authorization: `Bearer ${refreshed}` };
      const retryResponse = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers: retryHeaders,
        body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      });
      const retryPayload = await parseResponse(retryResponse);
      if (!retryResponse.ok) {
        const retryDetail =
          retryPayload && typeof retryPayload === 'object' && 'detail' in retryPayload
            ? retryPayload.detail
            : retryResponse.statusText;
        throw new ApiError(typeof retryDetail === 'string' ? retryDetail : 'Request failed', retryResponse.status, retryPayload);
      }
      return retryPayload;
    }
  }
  if (!response.ok) {
    const detail =
      payload && typeof payload === 'object' && 'detail' in payload ? payload.detail : response.statusText;
    throw new ApiError(typeof detail === 'string' ? detail : 'Request failed', response.status, payload);
  }
  return payload;
}
