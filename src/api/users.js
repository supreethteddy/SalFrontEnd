import { apiRequest } from './client';

export async function listUsers(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.page_size) query.set('page_size', String(params.page_size));
  const queryString = query.toString();
  return apiRequest(`/users${queryString ? `?${queryString}` : ''}`, { method: 'GET' });
}

export async function createUser(payload) {
  return apiRequest('/users', {
    method: 'POST',
    body: {
      email: payload.email,
      full_name: payload.full_name,
      password: payload.password,
      role: payload.role,
    },
  });
}

export async function updateUser(userId, payload) {
  return apiRequest(`/users/${userId}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function setUserStatus(userId, isActive) {
  return apiRequest(`/users/${userId}/status`, {
    method: 'PATCH',
    body: { is_active: isActive },
  });
}
