import { create } from 'zustand'

const hydrateUser = (role) => {
  if (!role) return null;
  return {
    name: role === 'Admin' ? 'Admin Milano' : 'Carlos Reyes',
    email: role === 'Admin' ? 'admin@test.com' : 'registrar@test.com',
    role,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(role === 'Admin' ? 'Admin Milano' : 'Carlos Reyes')}&background=2974B7&color=fff&bold=true`
  };
};

export const useAuthStore = create((set) => ({
  // Hydrate user object from localStorage on startup so TopBar/Sidebar work after a refresh
  user: hydrateUser(localStorage.getItem('role')),
  token: localStorage.getItem('token') || null,
  role: localStorage.getItem('role') || null,
  
  login: (email, password) => {
    const role = email.toLowerCase().includes('admin') ? 'Admin' : 'Registrar';
    const mockUser = hydrateUser(role);
    
    localStorage.setItem('token', 'mock-jwt-token-123');
    localStorage.setItem('role', role);
    
    set({ user: mockUser, token: 'mock-jwt-token-123', role });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    set({ user: null, token: null, role: null });
  }
}));
