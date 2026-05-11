import { apiRequest } from './client';
import { USE_REAL_API } from '../config/demoAuth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';
const API_KEY = import.meta.env.VITE_BACKEND_API_KEY || '';

const OPTIONAL_FORM_KEYS = [
  'first_names',
  'paternal_last_name',
  'maternal_last_name',
  'social_name',
  'birth_date',
  'gender',
  'father_name',
  'mother_name',
  'representative_run',
  'representative_name',
  'country_of_origin',
  'indigenous_declaration',
  'marital_status',
  'spouse_name',
  'health_prevision',
  'prais',
  'education_level',
  'occupation',
  'domicilio',
  'comuna',
];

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

export async function getPatientPhotoUrl(patientId) {
  if (!USE_REAL_API) return null;
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (API_KEY) headers['X-API-Key'] = API_KEY;
  const response = await fetch(`${API_BASE_URL}/patients/${patientId}/photo`, {
    method: 'GET',
    headers,
  });
  if (!response.ok) return null;
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

export async function createPatient(payload) {
  const formData = new FormData();
  const composed = [payload.first_names, payload.paternal_last_name, payload.maternal_last_name]
    .filter(Boolean)
    .join(' ')
    .trim();
  const fullName = (payload.full_name || composed || '').trim();
  formData.append('full_name', fullName);
  formData.append('rut', payload.rut ?? '');
  formData.append('phone', payload.phone ?? '');
  formData.append('email', payload.email ?? '');
  formData.append('address', payload.address ?? '');
  formData.append('consent_given', payload.consent_given ? 'true' : 'false');

  OPTIONAL_FORM_KEYS.forEach((key) => {
    const v = payload[key];
    if (v === undefined || v === null || v === '') return;
    if (typeof v === 'boolean') {
      formData.append(key, v ? 'true' : 'false');
    } else {
      formData.append(key, String(v));
    }
  });

  if (payload.belongs_to_sename_red === true || payload.belongs_to_sename_red === false) {
    formData.append('belongs_to_sename_red', payload.belongs_to_sename_red ? 'true' : 'false');
  }
  if (payload.belongs_to_mejor_ninez_red === true || payload.belongs_to_mejor_ninez_red === false) {
    formData.append('belongs_to_mejor_ninez_red', payload.belongs_to_mejor_ninez_red ? 'true' : 'false');
  }

  if (payload.photo) formData.append('photo', payload.photo, payload.photo.name || 'photo.jpg');
  if (payload.photo_front) formData.append('photo_front', payload.photo_front, payload.photo_front.name || 'photo_front.jpg');
  if (payload.photo_left_profile) {
    formData.append(
      'photo_left_profile',
      payload.photo_left_profile,
      payload.photo_left_profile.name || 'photo_left_profile.jpg'
    );
  }
  if (payload.photo_right_profile) {
    formData.append(
      'photo_right_profile',
      payload.photo_right_profile,
      payload.photo_right_profile.name || 'photo_right_profile.jpg'
    );
  }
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
