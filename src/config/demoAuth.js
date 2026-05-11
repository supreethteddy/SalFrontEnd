/** Front-end–only demo credentials (visible in bundle; for client UI walkthroughs only). */
export const DEMO_REGISTRAR = {
  email: 'register@gmail.com',
  password: '#Asd@12345',
};

export const DEMO_ADMIN = {
  email: 'admin@gmail.com',
  password: '#Asd@12345',
};

export const USE_REAL_API = import.meta.env.VITE_USE_REAL_API === 'true';

export function demoCredentialsMatch(email, password, expectedRole) {
  const em = (email || '').trim().toLowerCase();
  if (expectedRole === 'Admin') {
    return em === DEMO_ADMIN.email.toLowerCase() && password === DEMO_ADMIN.password;
  }
  return em === DEMO_REGISTRAR.email.toLowerCase() && password === DEMO_REGISTRAR.password;
}
