import { create } from 'zustand';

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
  role: localStorage.getItem('role') || null,

  /**
   * @param {string} email - any non-empty email
   * @param {string} password - any non-empty password (mock auth)
   * @param {'Admin' | 'Registrar'} role - set by the login page (admin vs registrar portal)
   */
  login: (email, password, role) => {
    const trimmed = email?.trim();
    if (!trimmed || !password || !role) return;

    const mockUser = buildUser(role, trimmed);

    localStorage.setItem('token', 'mock-jwt-token-123');
    localStorage.setItem('role', role);
    localStorage.setItem('userEmail', trimmed);

    set({ user: mockUser, token: 'mock-jwt-token-123', role });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userEmail');
    set({ user: null, token: null, role: null });
  },
}));
