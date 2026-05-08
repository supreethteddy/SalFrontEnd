import { apiRequest } from './client';

export async function listAppointments() {
  return apiRequest('/appointments', { method: 'GET' });
}

export async function uploadAppointments(file) {
  const formData = new FormData();
  formData.append('file', file, file.name || 'appointments.csv');
  return apiRequest('/appointments/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function sendReminder(appointmentId) {
  return apiRequest(`/appointments/${appointmentId}/remind`, {
    method: 'POST',
  });
}
