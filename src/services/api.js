const BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const KEY = 'aq_session';

export const getSession = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.expiraEn && Date.now() > s.expiraEn) {
      localStorage.removeItem(KEY);
      return { token: null, usuario: null };
    }
    return s || { token: null, usuario: null };
  } catch {
    return { token: null, usuario: null };
  }
};
export const setSession = (s) => localStorage.setItem(KEY, JSON.stringify(s));
export const clearSession = () => localStorage.removeItem(KEY);

/**
 * api('/api/ofertas')
 * api('/api/x', { method: 'POST', body: {...} })
 * api('/api/solicitudes', { method: 'POST', formData })
 */
export async function api(path, { method = 'GET', body, formData } = {}) {
  const { token } = getSession();
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (formData) {
    payload = formData; // el navegador pone el Content-Type con boundary
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`${BASE}${path}`, { method, headers, body: payload });

  if (res.status === 401 && path !== '/api/auth/login') {
    clearSession();
    window.location.href = '/login';
    throw Object.assign(new Error('Sesión expirada'), { status: 401 });
  }

  if (res.status === 204) return null;

  let data = null;
  const texto = await res.text();
  if (texto) {
    try { data = JSON.parse(texto); } catch { data = { message: texto }; }
  }

  if (!res.ok) {
    throw Object.assign(
      new Error(data?.message || data?.error || `Error ${res.status}`),
      { status: res.status, campos: data?.campos, data }
    );
  }
  return data;
}
