import { create } from 'zustand';
import { loginRequest, meRequest } from '../api/auth';
import { USE_REAL_API, demoCredentialsMatch } from '../config/demoAuth';

const displayNameFromEmail = (email) => {
  const local = email.split('@')[0] || email;
  return local.replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || email;
};

const buildUser = (role, email) => {
  if (!role) return null;
  const trimmed = email?.trim() || '';
  const fallbackEmail = role === 'Admin' ? 'admin@test.com' : 'registrar@test.com';
  const resolvedEmail = trimmed || fallbackEmail;
  const name = trimmed ? displayNameFromEmail(trimmed) : role === 'Admin' ? 'Admin Milano' : 'Carlos Reyes';
  return {
    name,
    email: resolvedEmail,
    role,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2974B7&color=fff&bold=true`,
  };
};

const hydrateUser = () => {
  const role = localStorage.getItem('role');
  if (!role) return null;
  const storedEmail = localStorage.getItem('userEmail');
  return buildUser(role, storedEmail || '');
};

export const useAuthStore = create((set) => ({
  user: hydrateUser(),
  token: localStorage.getItem('token') || null,
  refreshToken: localStorage.getItem('refreshToken') || null,
  role: localStorage.getItem('role') || null,
  isLoading: false,

  login: async (email, password, expectedRole) => {
    const trimmed = email?.trim();
    if (!trimmed || !password) return null;
    set({ isLoading: true });
    try {
      if (!USE_REAL_API) {
        if (!demoCredentialsMatch(trimmed, password, expectedRole)) {
          set({ isLoading: false });
          throw new Error('Invalid credentials');
        }
        const fakeToken = 'demo-front-token';
        localStorage.setItem('token', fakeToken);
        localStorage.removeItem('refreshToken');
        const role = expectedRole === 'Admin' ? 'Admin' : 'Registrar';
        const user = buildUser(role, trimmed);
        localStorage.setItem('role', role);
        localStorage.setItem('userEmail', trimmed);
        set({ user, token: fakeToken, refreshToken: null, role, isLoading: false });
        return role;
      }
      const tokenPayload = await loginRequest(trimmed, password, expectedRole);
      const token = tokenPayload.access_token;
      const refreshToken = tokenPayload.refresh_token;
      localStorage.setItem('token', token);
      if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
      const me = await meRequest();
      const role = me.role;
      const user = buildUser(role, me.email);
      localStorage.setItem('role', role);
      localStorage.setItem('userEmail', me.email);
      set({ user, token, refreshToken: refreshToken || null, role, isLoading: false });
      return role;
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('role');
      localStorage.removeItem('userEmail');
      set({ user: null, token: null, refreshToken: null, role: null, isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('role');
    localStorage.removeItem('userEmail');
    set({ user: null, token: null, refreshToken: null, role: null, isLoading: false });
  },
}));
