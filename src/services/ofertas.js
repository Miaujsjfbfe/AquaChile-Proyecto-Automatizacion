import { api } from './api';

export const listarOfertas = () => api('/api/ofertas');
export const obtenerOferta = (id) => api(`/api/ofertas/${id}`);