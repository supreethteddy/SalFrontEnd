import { apiRequest } from './client';

export async function loginRequest(email, password, expectedRole) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password, expected_role: expectedRole || null },
    skipAuth: true,
  });
}

export async function refreshRequest(refresh_token) {
  return apiRequest('/auth/refresh', {
    method: 'POST',
    body: { refresh_token },
    skipAuth: true,
  });
}

export async function meRequest() {
  return apiRequest('/auth/me', { method: 'GET' });
}

export async function forgotPasswordRequest(email) {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: { email },
    skipAuth: true,
  });
}
