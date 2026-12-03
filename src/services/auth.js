import { api, setSession, clearSession } from './api';

export async function login(email, password) {
  const r = await api('/api/auth/login', { method: 'POST', body: { email, password } });
  setSession({
    token: r.token,
    usuario: r.usuario,
    expiraEn: Date.now() + (r.expiraEnSegundos || 28800) * 1000,
  });
  return r.usuario; // { id, nombre, email, rol, ... }
}

export const logout = () => clearSession();
