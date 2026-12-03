import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listarEvaluaciones, listarEvaluadores } from '../services/evaluaciones';
import { api } from '../services/api';

/* ------------------------------------------------------------------ */
/*  Tipografías del sistema de diseño (Plus Jakarta Sans + Inter)      */
/*  Si ya las cargas en index.html puedes borrar este bloque.          */
/* ------------------------------------------------------------------ */
const FONTS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
.hr-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; font-feature-settings: 'tnum' on, 'cv05' on; }
.hr-head { font-family: 'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif; }
`;

// Imagen del banner: copia aqrecortado.jpg dentro de la carpeta /public
const BANNER_IMG = '/aqrecortado.jpg';

// Chips de competencias
const CHIP = {
  azul: 'bg-blue-100 text-blue-700',
  gris: 'bg-slate-100 text-slate-600 border border-slate-200',
  verde: 'bg-emerald-100 text-emerald-700',
};

const ESTADO_UI = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En curso',
  FINALIZADA: 'Finalizada',
  CANCELADA: 'Cancelada',
};

const iniciales = (n = '') =>
  n
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

const aFila = (e) => ({
  id: `AQ-${e.solicitudId}`,
  solicitudId: e.solicitudId,
  nombre: e.candidato?.nombre ?? '',
  rut: e.candidato?.rut ?? '',
  email: e.candidato?.email ?? '',
  cargo: e.cargo ?? '',
  area: `${e.fechaEvaluacion ?? ''} · ${(e.horaInicio ?? '').slice(0, 5)}`,
  competencias: (e.etiquetas ?? []).map((t, i) => ({ t, c: i === 0 ? 'azul' : 'gris' })),
  fecha: e.fechaEvaluacion ?? '',
  idoneidad: e.afinidad ?? 0,
  estado: ESTADO_UI[e.estado] ?? e.estado ?? 'Pendiente',
  psicologo: String(e.evaluador?.id ?? ''),
  psicologoNombre: e.evaluador?.nombre ?? 'Sin asignar',
});

// Color de barra y porcentaje según nivel de compatibilidad
const estiloIdoneidad = (v) => {
  if (v >= 90) return { barra: 'from-emerald-400 to-teal-500', texto: 'text-teal-700' };
  if (v >= 70) return { barra: 'from-sky-700 to-cyan-500', texto: 'text-sky-700' };
  return { barra: 'from-orange-400 to-amber-400', texto: 'text-orange-700' };
};

const IconoCheck = ({ className }) => (
  <svg className={`w-4 h-4 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

export default function HomeReclutador() {
  const navigate = useNavigate();
  const [filas, setFilas] = useState([]);
  const [evaluadores, setEvaluadores] = useState([]);
  const [resumen, setResumen] = useState({});
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [filtroPsicologo, setFiltroPsicologo] = useState('Todos');

  useEffect(() => {
    listarEvaluaciones().then((r) => setFilas(Array.isArray(r) ? r.map(aFila) : []));
    listarEvaluadores().then((r) => setEvaluadores(Array.isArray(r) ? r : []));
    api('/api/evaluaciones/resumen').then((r) => setResumen(r && typeof r === 'object' ? r : {}));
  }, []);

  const totalEvaluaciones = Object.values(resumen).reduce((acc, val) => acc + Number(val || 0), 0);
  const enProceso = Number(resumen.EN_PROCESO ?? 0);
  const completadas = Number(resumen.FINALIZADA ?? 0);
  const pendientes = Number(resumen.PENDIENTE ?? 0);

  const kpis = [
    {
      label: 'TOTAL EVALUACIONES',
      valor: String(totalEvaluaciones || filas.length),
      extra: null,
      caja: 'bg-[#f1f7ff] border-blue-200',
      labelColor: 'text-blue-700',
      extraColor: '',
      icono: <span className="w-2 h-2 rounded-full bg-blue-600" />,
    },
    {
      label: 'EN PROCESO / ENTREVISTA',
      valor: String(enProceso),
      extra: null,
      caja: 'bg-[#fffbea] border-amber-200',
      labelColor: 'text-amber-800',
      extraColor: '',
      icono: <span className="w-2 h-2 rounded-full bg-amber-500" />,
    },
    {
      label: 'COMPLETADAS',
      valor: String(completadas),
      extra: null,
      caja: 'bg-[#f0fdf8] border-emerald-200',
      labelColor: 'text-emerald-800',
      extraColor: 'text-emerald-700',
      icono: <IconoCheck className="text-emerald-600" />,
    },
    {
      label: 'PENDIENTES',
      valor: String(pendientes),
      extra: null,
      caja: 'bg-[#fbf5ff] border-purple-200',
      labelColor: 'text-purple-700',
      extraColor: 'text-purple-600',
      icono: <IconoCheck className="text-purple-500" />,
    },
  ];

  const candidatosFiltrados = filas.filter((c) => {
    const q = busqueda.toLowerCase();
    const coincideTexto =
      c.nombre.toLowerCase().includes(q) ||
      c.rut.toLowerCase().includes(q) ||
      c.cargo.toLowerCase().includes(q) ||
      c.id.toLowerCase().includes(q);

    const coincideEstado = filtroEstado === 'Todos' || c.estado === filtroEstado;
    const coincidePsicologo = filtroPsicologo === 'Todos' || c.psicologo === filtroPsicologo;

    return coincideTexto && coincideEstado && coincidePsicologo;
  });

  const fechaHoy = new Date().toLocaleDateString('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="hr-root min-h-screen bg-[#eef2f7] text-[#0b1c30] flex flex-col">
      <style>{FONTS_CSS}</style>

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-10 pt-6 pb-16 space-y-6">
        {/* ============================ BANNER ============================ */}
        <section className="relative overflow-hidden rounded-2xl bg-[#002B49] text-white shadow-lg">
          {/* Imagen del edificio (lado derecho) */}
          <div
            className="absolute inset-y-0 right-0 w-full lg:w-[65%] bg-cover bg-center"
            style={{ backgroundImage: `url('${BANNER_IMG}')` }}
          />
          {/* Desvanecido de la imagen hacia el azul marino */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #002B49 0%, #002B49 34%, rgba(0,43,73,0.88) 48%, rgba(0,43,73,0.45) 70%, rgba(0,43,73,0.25) 100%)',
            }}
          />
          {/* Tinte extra en móvil para que el texto siempre se lea */}
          <div className="absolute inset-0 bg-[#002B49]/60 lg:hidden" />

          <div className="relative z-10 px-6 sm:px-8 py-7 sm:py-8 flex flex-col lg:flex-row lg:items-start justify-between gap-6 min-h-[220px]">
            <div className="space-y-3.5 max-w-2xl">
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/25 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm whitespace-nowrap">
                <span aria-hidden="true">👋</span>
                ¡Hola, Dra. Morales! Bienvenido(a) de vuelta
              </span>

              <h1 className="hr-head text-3xl sm:text-4xl font-bold tracking-[-0.02em] leading-tight">
                Evaluaciones Psicolaborales
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                Gestiona, supervisa y coordina las solicitudes de evaluación psicolaboral para centros de cultivo y
                plantas de proceso.
              </p>
            </div>

            <span className="self-start lg:mt-10 inline-flex items-center gap-2.5 bg-[#002B49]/70 border border-white/25 px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-md whitespace-nowrap capitalize">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {fechaHoy}
            </span>
          </div>
        </section>

        {/* ============================= KPIs ============================= */}
        <section className="bg-white rounded-xl border border-slate-200/70 shadow-sm p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((k) => (
              <div key={k.label} className={`${k.caja} border rounded-lg px-4 py-3.5 space-y-1`}>
                <div className={`flex items-center gap-2 text-[11px] font-bold tracking-wider ${k.labelColor}`}>
                  {k.icono}
                  {k.label}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="hr-head text-[28px] leading-9 font-bold text-[#0b1c30]">{k.valor}</span>
                  {k.extra && <span className={`text-xs font-semibold ${k.extraColor}`}>{k.extra}</span>}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ======================= BÚSQUEDA Y FILTROS ======================= */}
        <section className="bg-white rounded-xl border border-slate-200/70 shadow-sm p-3">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-sky-600 absolute left-4 top-1/2 -translate-y-1/2"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por candidato, RUT o cargo específico..."
                className="w-full pl-11 pr-4 py-2.5 bg-white border-2 border-slate-300 rounded-xl text-sm text-[#0b1c30] placeholder-slate-500 shadow-sm focus:outline-none focus:border-sky-600 focus:ring-[3px] focus:ring-sky-600/15 transition"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-sky-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                  className="w-full sm:w-48 px-3 py-2.5 bg-white border border-slate-300 rounded-md text-sm font-medium text-[#0b1c30] focus:outline-none focus:border-sky-600 focus:ring-[3px] focus:ring-sky-600/15 transition"
                >
                  <option value="Todos">Todos los Estados</option>
                  <option value="Pendiente">Pendiente</option>
                  <option value="En curso">En curso</option>
                  <option value="Finalizada">Finalizada</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-sky-600 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
                <select
                  value={filtroPsicologo}
                  onChange={(e) => setFiltroPsicologo(e.target.value)}
                  className="w-full sm:w-56 px-3 py-2.5 bg-white border border-slate-300 rounded-md text-sm font-medium text-[#0b1c30] focus:outline-none focus:border-sky-600 focus:ring-[3px] focus:ring-sky-600/15 transition"
                >
                  <option value="Todos">Todos los Psicólogos</option>
                  {evaluadores.map((ev) => (
                    <option key={ev.id} value={String(ev.id)}>
                      {ev.nombre}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* ======================= TABLA DE CANDIDATOS ======================= */}
        <section className="bg-white rounded-xl border border-slate-200/70 shadow-sm overflow-hidden">
          <div className="overflow-x-auto p-3 pb-0">
            <table className="w-full text-left border-collapse min-w-[1050px]">
              <thead>
                <tr className="bg-[#f3f6fa] text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  <th className="py-3.5 px-5 rounded-tl-lg">Candidato</th>
                  <th className="py-3.5 px-4">Cargo y área</th>
                  <th className="py-3.5 px-4">Compatibilidad</th>
                  <th className="py-3.5 px-4">Competencias</th>
                  <th className="py-3.5 px-4">Fecha</th>
                  <th className="py-3.5 px-4">Psicólogo</th>
                  <th className="py-3.5 px-5 text-center rounded-tr-lg">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {candidatosFiltrados.map((c, i) => {
                  const est = estiloIdoneidad(c.idoneidad);
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Candidato */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-5">
                          <span className="w-4 text-base font-bold text-blue-600 tabular-nums">{i + 1}</span>
                          <div className="space-y-0.5">
                            <p className="hr-head font-bold text-[15px] leading-tight text-[#0b1c30]">{c.nombre}</p>
                            <p className="text-xs text-slate-600 font-mono">{c.rut}</p>
                            <p className="text-xs text-slate-500">{c.email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Cargo y área */}
                      <td className="py-3.5 px-4 max-w-[220px]">
                        <p className="hr-head font-bold text-[15px] leading-snug text-[#0b1c30]">{c.cargo}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{c.area}</p>
                      </td>

                      {/* Compatibilidad */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[150px]">
                          <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full bg-gradient-to-r ${est.barra} rounded-full`}
                              style={{ width: `${c.idoneidad}%` }}
                            />
                          </div>
                          <span className={`text-sm font-bold tabular-nums ${est.texto}`}>{c.idoneidad}%</span>
                        </div>
                      </td>

                      {/* Competencias */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1.5 max-w-[170px]">
                          {c.competencias.map((comp) => (
                            <span
                              key={comp.t}
                              className={`${CHIP[comp.c]} px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap`}
                            >
                              {comp.t}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Fecha */}
                      <td className="py-3.5 px-4 text-sm font-semibold text-slate-700 whitespace-nowrap tabular-nums">
                        {c.fecha}
                      </td>

                      {/* Psicólogo */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full border bg-blue-100 text-blue-700 border-blue-200 text-[11px] font-bold flex items-center justify-center shrink-0">
                            {iniciales(c.psicologoNombre)}
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-[#0b1c30] whitespace-nowrap">
                              {c.psicologoNombre}
                            </p>
                            <p className="text-xs text-slate-500">Asignado</p>
                          </div>
                        </div>
                      </td>

                      {/* Acciones */}
                      <td className="py-3.5 px-5 text-center">
                        <button
                          onClick={() => navigate(`/postulante/${c.solicitudId}`)}
                          aria-label={`Ver detalle de ${c.nombre}`}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {candidatosFiltrados.length === 0 && (
                  <tr>
                    <td colSpan="7" className="py-10 text-center text-slate-500 text-sm">
                      No se encontraron candidatos con los filtros seleccionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Paginación */}
          <div className="px-6 py-4 border-t border-slate-200 mt-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-700">
            <span>
              Mostrando <strong className="text-blue-600">1 a {candidatosFiltrados.length}</strong> de{' '}
              <strong className="text-[#0b1c30]">{filas.length}</strong> candidatos evaluados
            </span>
            <div className="flex items-center gap-3 text-sm font-semibold">
              <button aria-label="Anterior" className="px-1 text-slate-400 hover:text-slate-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button className="px-3 py-1 text-blue-700 border-b-2 border-blue-600 font-bold">1</button>
              <button className="px-2 py-1 text-slate-600 hover:text-blue-700">2</button>
              <button className="px-2 py-1 text-slate-600 hover:text-blue-700">3</button>
              <span className="text-slate-400">...</span>
              <button className="px-2 py-1 text-slate-600 hover:text-blue-700">10</button>
              <button aria-label="Siguiente" className="px-1 text-slate-700 hover:text-blue-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}