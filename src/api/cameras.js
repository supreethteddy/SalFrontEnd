import { apiRequest } from './client';

export async function listCameras() {
  return apiRequest('/cameras', { method: 'GET' });
}
