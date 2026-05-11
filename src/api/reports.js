import { apiRequest } from './client';
import { USE_REAL_API } from '../config/demoAuth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';
const API_KEY = import.meta.env.VITE_BACKEND_API_KEY || '';

export async function getVisitFrequency(timeframeDays) {
  return apiRequest(`/reports/visit-frequency?timeframe=${timeframeDays}`, { method: 'GET' });
}

export async function getAttendance() {
  return apiRequest('/reports/attendance', { method: 'GET' });
}

export async function getReportLogs(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.page_size) query.set('page_size', String(params.page_size));
  const queryString = query.toString();
  return apiRequest(`/reports/logs${queryString ? `?${queryString}` : ''}`, { method: 'GET' });
}

export async function downloadReportCsv() {
  if (!USE_REAL_API) {
    return new Blob(['timestamp,camera,patient,demo\n'], { type: 'text/csv;charset=utf-8' });
  }
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (API_KEY) headers['X-API-Key'] = API_KEY;
  const response = await fetch(`${API_BASE_URL}/reports/export`, { headers });
  if (!response.ok) {
    throw new Error(`Export failed (${response.status})`);
  }
  return response.blob();
}
