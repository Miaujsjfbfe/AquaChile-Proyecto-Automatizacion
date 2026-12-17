import { api } from './api';

export function postular(datos, cvFile) {
  const fd = new FormData();
  fd.append('datos', new Blob([JSON.stringify(datos)], { type: 'application/json' }));
  fd.append('cv', cvFile);
  return api('/api/solicitudes', { method: 'POST', formData: fd });
}

export const listarSolicitudes = (estado, cargo) => api('/api/solicitudes', { params: { estado, cargo } });
export const obtenerSolicitud = (id) => api(`/api/solicitudes/${id}`);
export const cambiarEstado = (id, estado) => api(`/api/solicitudes/${id}/estado`, { method: 'PATCH', params: { estado } });
export const reanalizar = (id) => api(`/api/solicitudes/${id}/reanalizar`, { method: 'POST' });
export const eliminarSolicitud = (id) => api(`/api/solicitudes/${id}`, { method: 'DELETE' });
//export const descargarCv = (id) => api(`/api/solicitudes/${id}/cv`, { responseType: 'blob' }); 
// CAMBIAR A VER CARPETA EN DRIVE
