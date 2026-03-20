import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import ProtectedRoute from './ProtectedRoute';

// Registrar Pages
import RegistrarDashboard from '../pages/registrar/Dashboard';
import RegisterPatient from '../pages/registrar/RegisterPatient';
import SearchPatient from '../pages/registrar/SearchPatient';
import AppointmentUpload from '../pages/registrar/AppointmentUpload';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import UserManagement from '../pages/admin/UserManagement';
import CameraMonitoring from '../pages/admin/CameraMonitoring';
import Reports from '../pages/admin/Reports';
import Messaging from '../pages/admin/Messaging';
import Settings from '../pages/admin/Settings';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        
        {/* Registrar Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Registrar', 'Admin']} />}>
          <Route path="/registrar/dashboard" element={<RegistrarDashboard />} />
          <Route path="/registrar/register" element={<RegisterPatient />} />
          <Route path="/registrar/search" element={<SearchPatient />} />
          <Route path="/registrar/upload" element={<AppointmentUpload />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/cameras" element={<CameraMonitoring />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/messaging" element={<Messaging />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
