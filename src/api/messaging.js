import { apiRequest } from './client';

export async function uploadRecipients(file) {
  const formData = new FormData();
  formData.append('file', file, file.name || 'recipients.csv');
  return apiRequest('/messaging/upload-recipients', {
    method: 'POST',
    body: formData,
  });
}

export async function testSend(payload) {
  return apiRequest('/messaging/test-send', {
    method: 'POST',
    body: payload,
  });
}

export async function bulkSend(payload) {
  return apiRequest('/messaging/bulk-send', {
    method: 'POST',
    body: payload,
  });
}

export async function getMessageLogs(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.page_size) query.set('page_size', String(params.page_size));
  const queryString = query.toString();
  return apiRequest(`/messaging/logs${queryString ? `?${queryString}` : ''}`, { method: 'GET' });
}

export async function getReplies(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.page_size) query.set('page_size', String(params.page_size));
  const queryString = query.toString();
  return apiRequest(`/messaging/replies${queryString ? `?${queryString}` : ''}`, { method: 'GET' });
}
