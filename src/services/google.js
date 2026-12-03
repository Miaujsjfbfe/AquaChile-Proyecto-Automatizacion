import { api } from './api';

export const estadoGoogle = () => api('/api/google/estado');   // { conectado, email }
export const urlGoogle = () => api('/api/google/auth-url');     // { url }
export const desconectarGoogle = () => api('/api/google/conexion', { method: 'DELETE' });
