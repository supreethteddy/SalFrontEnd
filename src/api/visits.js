import { apiRequest } from './client';

export async function listVisits(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.page_size) query.set('page_size', String(params.page_size));
  if (params.camera_id) query.set('camera_id', String(params.camera_id));
  if (params.since) query.set('since', params.since);
  const queryString = query.toString();
  return apiRequest(`/visits${queryString ? `?${queryString}` : ''}`, { method: 'GET' });
}
