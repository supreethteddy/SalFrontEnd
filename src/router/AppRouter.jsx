import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import AdminLogin from '../pages/auth/AdminLogin';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ProtectedRoute from './ProtectedRoute';

// Registrar Pages
import RegistrarDashboard from '../pages/registrar/Dashboard';
import RegisterPatient from '../pages/registrar/RegisterPatient';
import SearchPatient from '../pages/registrar/SearchPatient';
import AppointmentUpload from '../pages/registrar/AppointmentUpload';
import RegistrarSettings from '../pages/registrar/Settings';

// Admin Pages
import AdminDashboard from '../pages/admin/Dashboard';
import UserManagement from '../pages/admin/UserManagement';
import CameraMonitoring from '../pages/admin/CameraMonitoring';
import Reports from '../pages/admin/Reports';
import Messaging from '../pages/admin/Messaging';
import Settings from '../pages/admin/Settings';

const isAdminPortal = () => window.location.port === '5173';

export default function AppRouter() {
  const adminPortal = isAdminPortal();
  const defaultLoginPath = adminPortal ? '/admin/login' : '/login';

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={adminPortal ? <Navigate to="/admin/login" replace /> : <Login />} />
        <Route path="/admin/login" element={adminPortal ? <AdminLogin /> : <Navigate to="/login" replace />} />
        <Route path="/forgot-password" element={adminPortal ? <Navigate to="/admin/forgot-password" replace /> : <ForgotPassword />} />
        <Route path="/admin/forgot-password" element={adminPortal ? <ForgotPassword admin /> : <Navigate to="/forgot-password" replace />} />

        {/* Registrar routes — Registrar role only */}
        <Route element={<ProtectedRoute allowedRoles={['Registrar']} loginRedirect="/login" />}>
          <Route path="/registrar/dashboard" element={<RegistrarDashboard />} />
          <Route path="/registrar/register" element={<RegisterPatient />} />
          <Route path="/registrar/search" element={<SearchPatient />} />
          <Route path="/registrar/upload" element={<AppointmentUpload />} />
          <Route path="/registrar/settings" element={<RegistrarSettings />} />
        </Route>

        {/* Admin routes — Admin role only */}
        <Route element={<ProtectedRoute allowedRoles={['Admin']} loginRedirect="/admin/login" />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/cameras" element={<CameraMonitoring />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/messaging" element={<Messaging />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>

        <Route path="/" element={<Navigate to={defaultLoginPath} replace />} />
        <Route path="*" element={<Navigate to={defaultLoginPath} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
