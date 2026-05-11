function pathnameOf(path) {
  const i = path.indexOf('?');
  return i === -1 ? path : path.slice(0, i);
}

function readObjectBody(body) {
  if (body == null) return {};
  if (body instanceof FormData) {
    const o = {};
    for (const [k, v] of body.entries()) {
      if (v instanceof File) continue;
      o[k] = v;
    }
    return o;
  }
  if (typeof body === 'object') return body;
  return {};
}

/**
 * When no backend is configured, satisfy apiRequest without fetch so screens load without network errors.
 */
export async function demoApiResponse(path, method, rawBody) {
  const pathname = pathnameOf(path);
  const m = (method || 'GET').toUpperCase();
  const body = readObjectBody(rawBody);

  if (pathname === '/auth/forgot-password' && m === 'POST') {
    return {};
  }

  if (pathname === '/patients/next-clinical-id' && m === 'GET') {
    return { clinical_id: 'DEMO-0420' };
  }

  if (pathname === '/patients' && m === 'POST') {
    const fullName = (body.full_name || 'Demo patient').trim();
    return {
      id: Math.floor(Math.random() * 1e9),
      full_name: fullName,
      clinical_id: `DEMO-${String(Math.floor(1000 + Math.random() * 8999))}`,
    };
  }

  if (pathname.startsWith('/patients') && m === 'GET') {
    return { items: [], total: 0 };
  }

  if (pathname.startsWith('/visits') && m === 'GET') {
    return { items: [], total: 0 };
  }

  if (pathname === '/appointments' && m === 'GET') {
    return [];
  }

  if (pathname === '/appointments/upload' && m === 'POST') {
    return { uploaded: 0, message: 'demo' };
  }

  if (m === 'POST' && /^\/appointments\/[^/]+\/remind$/.test(pathname)) {
    return { ok: true };
  }

  if (pathname.startsWith('/messaging/logs') && m === 'GET') {
    return { items: [], total: 0 };
  }

  if (pathname.startsWith('/messaging/replies') && m === 'GET') {
    return { items: [], total: 0 };
  }

  if (pathname === '/messaging/test-send' && m === 'POST') {
    return { ok: true };
  }

  if (pathname === '/messaging/bulk-send' && m === 'POST') {
    return { ok: true };
  }

  if (pathname === '/messaging/upload-recipients' && m === 'POST') {
    return { ok: true };
  }

  if (pathname.startsWith('/reports/visit-frequency') && m === 'GET') {
    return { points: [] };
  }

  if (pathname === '/reports/attendance' && m === 'GET') {
    return { items: [] };
  }

  if (pathname.startsWith('/reports/logs') && m === 'GET') {
    return { items: [], total: 0 };
  }

  if (pathname === '/users' && m === 'POST') {
    return {
      id: Math.floor(Math.random() * 1e9),
      full_name: body.full_name || 'User',
      email: body.email || 'user@demo.local',
      role: body.role || 'Registrar',
      is_active: true,
    };
  }

  const userPut = pathname.match(/^\/users\/([^/]+)$/);
  if (userPut && m === 'PUT') {
    const id = userPut[1];
    return {
      id: Number(id) || id,
      full_name: body.full_name ?? 'User',
      email: body.email ?? 'user@demo.local',
      role: body.role ?? 'Registrar',
      is_active: true,
    };
  }

  const userStatus = pathname.match(/^\/users\/([^/]+)\/status$/);
  if (userStatus && m === 'PATCH') {
    const id = userStatus[1];
    return {
      id: Number(id) || id,
      full_name: 'Demo User',
      email: 'demo@salud360.local',
      role: 'Registrar',
      is_active: Boolean(body.is_active),
    };
  }

  if (pathname.startsWith('/users') && m === 'GET') {
    return { items: [], total: 0 };
  }

  if (pathname === '/cameras' && m === 'GET') {
    return [];
  }

  if (pathname === '/settings' && m === 'GET') {
    return {
      face: { threshold: 0.5, fps: 3 },
      sms: { provider_name: 'Twilio', api_key: '', from_number: 'Salud360' },
      email: {},
      whatsapp: {},
      system: {
        system_name: 'Salud360',
        institution_name: 'CESFAM Milano — Temuco',
        timezone: 'America/Santiago',
      },
    };
  }

  if (pathname.startsWith('/settings/') && (m === 'PUT' || m === 'PATCH')) {
    return {};
  }

  if (import.meta.env.DEV) {
    console.warn('[demo API] unhandled stub:', m, pathname);
  }
  return {};
}
