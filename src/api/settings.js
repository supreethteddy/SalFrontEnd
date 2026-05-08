import { apiRequest } from './client';

export async function getSettingsBundle() {
  return apiRequest('/settings', { method: 'GET' });
}

export async function updateFaceSettings(payload) {
  return apiRequest('/settings/face', {
    method: 'PUT',
    body: payload,
  });
}

export async function updateSmsSettings(payload) {
  return apiRequest('/settings/sms', {
    method: 'PUT',
    body: payload,
  });
}

export async function updateWhatsappSettings(payload) {
  return apiRequest('/settings/whatsapp', {
    method: 'PUT',
    body: payload,
  });
}

export async function updateSystemSettings(payload) {
  return apiRequest('/settings/system', {
    method: 'PUT',
    body: payload,
  });
}

export async function updateEmailSettings(payload) {
  return apiRequest('/settings/email', {
    method: 'PUT',
    body: payload,
  });
}
