import { api } from './api';

export const listarEvaluaciones = ({ estado, fecha, evaluadorId } = {}) => {
  const q = new URLSearchParams();
  if (estado) q.set('estado', estado);
  if (fecha) q.set('fecha', fecha);
  if (evaluadorId) q.set('evaluadorId', evaluadorId);
  const s = q.toString();
  return api(`/api/evaluaciones${s ? `?${s}` : ''}`);
};

export const resumenEvaluaciones = () => api('/api/evaluaciones/resumen');
export const listarEvaluadores = () => api('/api/usuarios?rol=EVALUADOR');
export const disponibilidad = (evaluadorId, fecha) =>
  api(`/api/evaluadores/${evaluadorId}/disponibilidad?fecha=${fecha}`);
export const crearEvaluacion = (dto) => api('/api/evaluaciones', { method: 'POST', body: dto });
