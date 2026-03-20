import { format, subDays, subMinutes } from 'date-fns';

const now = new Date();

const firstNames = ['Alejandro', 'Camila', 'Diego', 'Valentina', 'Matías', 'Sofía', 'Sebastián', 'Isadora', 'Felipe', 'Catalina', 'Rodrigo', 'Antonia', 'Andrés', 'Javiera', 'Ignacio', 'Constanza', 'Pablo', 'Daniela', 'Tomás', 'Fernanda'];
const lastNames = ['Silva', 'Miranda', 'Reyes', 'Castro', 'Vargas', 'Torres', 'Rivera', 'Ramos', 'Paredes', 'Salinas'];

export const mockUsers = [
  { id: 1, name: 'Admin Milano', email: 'admin@saludtemuco.cl', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Juan Pérez', email: 'registrar1@saludtemuco.cl', role: 'Registrar', status: 'Active' },
  { id: 3, name: 'Sofia Torres', email: 'registrar2@saludtemuco.cl', role: 'Registrar', status: 'Disabled' }
];

export const mockPatients = Array.from({ length: 20 }, (_, i) => ({
  id: `p-${i + 1}`,
  name: `${firstNames[i]} ${lastNames[i % lastNames.length]}`,
  rut: `${Math.floor(10 + Math.random() * 15)}.${Math.floor(100 + Math.random() * 899)}.${Math.floor(100 + Math.random() * 899)}-${Math.floor(Math.random() * 9)}`,
  phone: `+56 9 ${Math.floor(10000000 + Math.random() * 89999999)}`,
  address: `${Math.floor(100 + i * 20)} Oak Street, Temuco`,
  consentStatus: i % 5 === 0 ? 'Pending' : 'Signed',
  lastVisit: format(subDays(now, Math.floor(Math.random() * 30)), 'yyyy-MM-dd HH:mm'),
  photoUrl: `https://i.pravatar.cc/150?u=patient${i}`
}));

export const mockVisits = Array.from({ length: 50 }, (_, i) => {
  const patient = mockPatients[Math.floor(Math.random() * mockPatients.length)];
  return {
    id: `v-${i + 1}`,
    patientId: patient.id,
    patientName: patient.name,
    patientRut: patient.rut,
    patientPhoto: patient.photoUrl,
    timestamp: format(subMinutes(now, i * 45), 'yyyy-MM-dd HH:mm:ss'),
    camera: i % 2 === 0 ? 'Camera 1 — Main Entrance' : 'Camera 2 — Secondary',
    confidence: (0.7 + Math.random() * 0.28).toFixed(2),
    status: 'Recognized'
  };
});

export const mockAppointments = Array.from({ length: 15 }, (_, i) => ({
  id: `a-${i + 1}`,
  patientName: mockPatients[i]?.name || 'Unknown',
  phone: mockPatients[i]?.phone || '+56 9 00000000',
  date: format(now, 'yyyy-MM-dd'),
  time: format(now, 'HH:mm')
}));

export const mockMessageLogs = Array.from({ length: 30 }, (_, i) => ({
  id: `m-${i + 1}`,
  recipient: mockPatients[i % 20]?.name || 'Unknown',
  channel: i % 3 === 0 ? 'SMS' : 'WhatsApp',
  status: i % 10 === 0 ? 'Failed' : i % 5 === 0 ? 'No Response' : 'Delivered',
  timestamp: format(subMinutes(now, i * 60), 'yyyy-MM-dd HH:mm')
}));
