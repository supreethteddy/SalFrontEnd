import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import AppShell from '../components/layout/AppShell';

export default function ProtectedRoute({ allowedRoles, loginRedirect = '/login' }) {
  const { token, role } = useAuthStore();

  if (!token) {
    return <Navigate to={loginRedirect} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If logged in but wrong role, redirect to their proper dashboard
    return <Navigate to={role === 'Admin' ? '/admin/dashboard' : '/registrar/dashboard'} replace />;
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
