import { apiRequest } from './client';

export async function listPatients(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.page_size) query.set('page_size', String(params.page_size));
  if (params.search) query.set('search', params.search);
  if (params.consent_status) query.set('consent_status', params.consent_status);
  const queryString = query.toString();
  return apiRequest(`/patients${queryString ? `?${queryString}` : ''}`, { method: 'GET' });
}

export async function getNextClinicalId() {
  return apiRequest('/patients/next-clinical-id', { method: 'GET' });
}

export async function createPatient(payload) {
  const formData = new FormData();
  formData.append('full_name', payload.full_name);
  formData.append('rut', payload.rut);
  formData.append('phone', payload.phone);
  formData.append('email', payload.email);
  formData.append('address', payload.address || '');
  formData.append('consent_given', payload.consent_given ? 'true' : 'false');
  if (payload.photo) formData.append('photo', payload.photo, payload.photo.name || 'photo.jpg');
  if (payload.signature) {
    formData.append('signature', payload.signature, payload.signature.name || 'signature.png');
  }
  if (payload.consent_signature) {
    formData.append(
      'consent_signature',
      payload.consent_signature,
      payload.consent_signature.name || 'consent_signature.png'
    );
  }

  return apiRequest('/patients', {
    method: 'POST',
    body: formData,
  });
}
