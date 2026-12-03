import { api } from "./api";

export function postular(datos, cvFile) {
  const fd = new FormData();
  // "datos" debe ir como JSON con su content-type, si no Spring devuelve 415
  fd.append("datos", new Blob([JSON.stringify(datos)], { type: "application/json" }));
  fd.append("cv", cvFile);
  return api("/api/solicitudes", { method: "POST", formData: fd });
}
export const listarSolicitudes = (estado, cargo) => api("/api/solicitudes", { params: { estado, cargo } });
export const obtenerSolicitud = (id) => api(`/api/solicitudes/${id}`);
export const cambiarEstado = (id, estado) => api(`/api/solicitudes/${id}/estado`, { method: "PATCH", params: { estado } });