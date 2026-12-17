import { api } from './api';

// ---------- Públicas (portal de postulantes, sin login) ----------
export const listarOfertasPublicas = (params = {}) => {
  const qs = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v != null && v !== '')
  ).toString();
  return api(`/api/public/ofertas${qs ? `?${qs}` : ''}`);
};
export const obtenerOfertaPublica = (id) => api(`/api/public/ofertas/${id}`);

// ---------- Admin ----------
export const listarOfertas = () => api('/api/ofertas');
export const obtenerOferta = (id) => api(`/api/ofertas/${id}`);
export const crearOferta = (dto) => api('/api/ofertas', { method: 'POST', body: dto });
export const actualizarOferta = (id, dto) => api(`/api/ofertas/${id}`, { method: 'PUT', body: dto });
export const publicarOferta = (id) => api(`/api/ofertas/${id}/publicar`, { method: 'PATCH' });
export const despublicarOferta = (id) => api(`/api/ofertas/${id}/despublicar`, { method: 'PATCH' });
export const eliminarOferta = (id) => api(`/api/ofertas/${id}`, { method: 'DELETE' });