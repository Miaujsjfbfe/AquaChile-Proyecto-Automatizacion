import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listarEvaluaciones } from '../services/evaluaciones';
import { getSession } from '../services/api';


const FONTS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
.he-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; font-feature-settings: 'tnum' on, 'cv05' on; }
.he-head { font-family: 'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif; }
`;

const BANNER_IMG = '/aqrecortado.jpg';

/* ------------------------------ FECHAS ------------------------------ */
const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const aDate = (fechaISO) => {
  const [y, m, d] = fechaISO.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const semanaISO = (fecha) => {
  const d = new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
  const dia = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dia);
  const inicioAnio = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - inicioAnio) / 86400000 + 1) / 7);
};

const hhmm = (t) => (t ? String(t).slice(0, 5) : '');

/* ------------------------- MAPEO BACKEND -> UI ------------------------- */
// Los valores exactos de los enums EstadoEvaluacion y ModalidadEvaluacion no los conozco,
// así que se interpretan por palabras clave. Si los tuyos son distintos, ajusta aquí.
const estadoUI = (estado = '') => {
  const v = String(estado).toUpperCase();
  if (v.includes('CANCEL')) return 'Cancelada';
  if (v.includes('COMPLET') || v.includes('FINAL') || v.includes('REALIZ')) return 'Completada';
  if (v.includes('CURSO') || v.includes('PROCESO')) return 'En curso';
  if (v.includes('PENDIENTE')) return 'Pendiente';
  return 'Agendada';
};

const esPresencial = (modalidad = '') => String(modalidad).toUpperCase().includes('PRES');

const evaluacionAItem = (ev) => {
  const c = ev.candidato || {};
  const presencial = esPresencial(ev.modalidad);
  return {
    id: ev.id,
    solicitudId: ev.solicitudId,
    fecha: ev.fechaEvaluacion,
    horaInicio: hhmm(ev.horaInicio),
    hora: `${hhmm(ev.horaInicio)} - ${hhmm(ev.horaFin)}`,
    presencial,
    modalidad: presencial ? 'Presencial' : 'Remoto (Meet)',
    modalidadCorta: presencial ? 'Presencial' : 'Meet',
    enlaceMeet: ev.enlaceMeet || null,
    candidato: c.nombre || 'Sin nombre',
    rut: c.rut || '',
    cargo: ev.cargo || '',
    estado: estadoUI(ev.estado),
    afinidad: ev.afinidad ?? null,
  };
};

/* ----------------------------- ESTILOS ----------------------------- */
const ESTADO_ESTILO = {
  'En curso': {
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    punto: 'bg-emerald-500',
    borde: 'border-l-emerald-500',
    hora: 'text-[#006398]',
  },
  Pendiente: {
    badge: 'bg-amber-50 text-amber-700 border-amber-300',
    punto: 'bg-amber-500',
    borde: 'border-l-amber-400',
    hora: 'text-slate-500',
  },
  Agendada: {
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    punto: 'bg-sky-500',
    borde: 'border-l-sky-400',
    hora: 'text-slate-500',
  },
  Completada: {
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    punto: 'bg-slate-500',
    borde: 'border-l-slate-400',
    hora: 'text-slate-500',
  },
  Cancelada: {
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    punto: 'bg-rose-500',
    borde: 'border-l-rose-400',
    hora: 'text-slate-400',
  },
};

const COLOR_PUNTO = {
  'En curso': 'bg-emerald-500',
  Pendiente: 'bg-amber-400',
  Agendada: 'bg-sky-400',
  Completada: 'bg-slate-400',
  Cancelada: 'bg-rose-400',
};
const PRIORIDAD_PUNTO = ['En curso', 'Pendiente', 'Agendada', 'Completada', 'Cancelada'];

/* ------------------------------ ICONOS ------------------------------ */
const Icono = ({ children, className = 'w-4 h-4' }) => (
  <svg
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    viewBox="0 0 24 24"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const IconCalendario = (p) => (
  <Icono {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </Icono>
);
const IconReloj = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15 14" />
  </Icono>
);
const IconVideo = (p) => (
  <Icono {...p}>
    <rect x="2" y="6" width="14" height="12" rx="2" />
    <path d="M22 8l-6 4 6 4V8z" />
  </Icono>
);
const IconEdificio = (p) => (
  <Icono {...p}>
    <rect x="4" y="3" width="16" height="18" rx="1" />
    <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" />
  </Icono>
);
const IconPlay = (p) => (
  <Icono {...p}>
    <polygon points="7 4 19 12 7 20 7 4" />
  </Icono>
);
const IconUsuarios = (p) => (
  <Icono {...p}>
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </Icono>
);
const IconCheckCirculo = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 12.5l2.5 2.5 4.5-5" />
  </Icono>
);
const IconArena = (p) => (
  <Icono {...p}>
    <path d="M6 2h12M6 22h12" />
    <path d="M7 2c0 5 3 6 5 10-2 4-5 5-5 10M17 2c0 5-3 6-5 10 2 4 5 5 5 10" />
  </Icono>
);
const IconFlecha = ({ dir = 'right', className = 'w-4 h-4' }) => (
  <Icono className={className}>
    <path d={dir === 'right' ? 'M9 5l7 7-7 7' : 'M15 19l-7-7 7-7'} />
  </Icono>
);

/* --------------------------- COMPONENTE --------------------------- */
export default function HomeEvaluador() {
  const navigate = useNavigate();
  const { usuario } = getSession();

  const hoy = useMemo(() => iso(new Date()), []);
  const [fechaSeleccionada, setFechaSeleccionada] = useState(hoy);
  const [mesVisible, setMesVisible] = useState(() => {
    const d = new Date();
    return { anio: d.getFullYear(), mes: d.getMonth() };
  });

  const [evaluaciones, setEvaluaciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const cargar = useCallback(() => {
    setCargando(true);
    setError('');
    // El backend debería devolver solo las del evaluador logueado; evaluadorId lo refuerza.
    listarEvaluaciones({ evaluadorId: usuario?.id })
      .then((lista) => {
        const items = (Array.isArray(lista) ? lista : []).map(evaluacionAItem);
        items.sort((a, b) =>
          `${a.fecha} ${a.horaInicio}`.localeCompare(`${b.fecha} ${b.horaInicio}`)
        );
        setEvaluaciones(items);
      })
      .catch((e) => {
        console.error('Error cargando evaluaciones:', e);
        setError(
          e.status === 403
            ? 'Tu usuario no tiene permiso para ver las evaluaciones.'
            : e.status
            ? `Error ${e.status}: ${e.message}`
            : 'No se pudo conectar con el servidor.'
        );
      })
      .finally(() => setCargando(false));
  }, [usuario?.id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  /* ----------------------------- derivados ----------------------------- */
  const entrevistasVisibles = evaluaciones.filter((e) => e.fecha === fechaSeleccionada);
  const evaluacionesHoy = evaluaciones.filter((e) => e.fecha === hoy);
  const completadasHoy = evaluacionesHoy.filter((e) => e.estado === 'Completada').length;
  const activas = evaluaciones.filter((e) => e.estado !== 'Completada' && e.estado !== 'Cancelada');
  const conEnlace = activas.filter((e) => !e.presencial && e.enlaceMeet).length;
  const completadas = evaluaciones.filter((e) => e.estado === 'Completada').length;

  // Punto de color por día del mes visible
  const puntosPorDia = useMemo(() => {
    const mapa = {};
    evaluaciones.forEach((e) => {
      const d = aDate(e.fecha);
      if (d.getFullYear() !== mesVisible.anio || d.getMonth() !== mesVisible.mes) return;
      const dia = d.getDate();
      const actual = mapa[dia];
      if (!actual || PRIORIDAD_PUNTO.indexOf(e.estado) < PRIORIDAD_PUNTO.indexOf(actual)) {
        mapa[dia] = e.estado;
      }
    });
    return mapa;
  }, [evaluaciones, mesVisible]);

  // Celdas del calendario (semana empieza en lunes)
  const celdas = useMemo(() => {
    const { anio, mes } = mesVisible;
    const primerDiaSemana = (new Date(anio, mes, 1).getDay() + 6) % 7;
    const diasMes = new Date(anio, mes + 1, 0).getDate();
    const diasMesAnterior = new Date(anio, mes, 0).getDate();
    const lista = [];
    for (let i = primerDiaSemana - 1; i >= 0; i--) {
      lista.push({ dia: diasMesAnterior - i, fuera: true });
    }
    for (let d = 1; d <= diasMes; d++) {
      lista.push({ dia: d, fuera: false, clave: iso(new Date(anio, mes, d)) });
    }
    let sig = 1;
    while (lista.length % 7 !== 0) lista.push({ dia: sig++, fuera: true });
    return lista;
  }, [mesVisible]);

  const cambiarMes = (delta) =>
    setMesVisible(({ anio, mes }) => {
      const d = new Date(anio, mes + delta, 1);
      return { anio: d.getFullYear(), mes: d.getMonth() };
    });

  const fechaSelDate = aDate(fechaSeleccionada);
  const etiquetaDia =
    fechaSeleccionada === hoy
      ? ' (HOY)'
      : fechaSeleccionada === iso(new Date(Date.now() + 86400000))
      ? ' (MAÑANA)'
      : '';

  const fechaHeader = new Date().toLocaleDateString('es-CL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const fechaHeaderCap = fechaHeader.charAt(0).toUpperCase() + fechaHeader.slice(1);

  // Botón principal de cada tarjeta según el estado de la entrevista
  const accionPrincipal = (estado) => {
    if (estado === 'En curso') return { texto: 'Entrar a Entrevista', icono: <IconVideo /> };
    if (estado === 'Pendiente') return { texto: 'Iniciar Entrevista', icono: <IconPlay className="w-3.5 h-3.5" /> };
    if (estado === 'Completada') return { texto: 'Ver Resultado', icono: <IconCheckCirculo /> };
    return { texto: 'Ver Pauta', icono: <IconCalendario /> };
  };

  const irAEvaluacion = (e) =>
    // OJO: confirma que tu ruta /evaluacion/:id espera el id de la solicitud (como el Detalle de Postulante)
    navigate(`/evaluacion/${e.solicitudId ?? e.id}`, { state: { entrevista: e } });

  return (
    <div className="he-root min-h-screen bg-[#eef2f7] text-[#0b1c30] flex flex-col">
      <style>{FONTS_CSS}</style>

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-10 pt-6 pb-14 space-y-6">
        {/* ============================ BANNER ============================ */}
        <section className="relative overflow-hidden rounded-2xl bg-[#002B49] text-white shadow-lg">
          <div
            className="absolute inset-y-0 right-0 w-full lg:w-[65%] bg-cover bg-center"
            style={{ backgroundImage: `url('${BANNER_IMG}')` }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #002B49 0%, #002B49 34%, rgba(0,43,73,0.88) 48%, rgba(0,43,73,0.45) 70%, rgba(0,43,73,0.25) 100%)',
            }}
          />
          <div className="absolute inset-0 bg-[#002B49]/60 lg:hidden" />

          <div className="relative z-10 px-6 sm:px-8 pt-6 pb-6 space-y-4">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/25 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm whitespace-nowrap">
                <IconCalendario className="w-3.5 h-3.5" />
                {fechaHeaderCap}
              </span>

              <h1 className="he-head text-3xl sm:text-4xl font-bold tracking-[-0.02em] leading-tight">
                ¡Buen día{usuario?.nombre ? `, ${usuario.nombre}` : ''}! <span aria-hidden="true">👋</span>
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-3xl">
                Bienvenida a tu portal de gestión. Revisa las entrevistas psicolaborales que tienes agendadas y entra
                a cada una desde aquí.
              </p>
            </div>

            {/* Tarjetas de métricas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              <div className="bg-white text-[#0b1c30] rounded-xl border-2 border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-blue-100 text-[#002B49] flex items-center justify-center shrink-0">
                    <IconUsuarios className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="he-head text-2xl font-bold leading-7">{evaluacionesHoy.length}</p>
                    <p className="text-xs text-slate-600 font-medium">Entrevistas hoy</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-blue-800 bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-full whitespace-nowrap">
                  {completadasHoy} completadas
                </span>
              </div>

              <div className="bg-white text-[#0b1c30] rounded-xl border-2 border-emerald-300 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <IconCheckCirculo className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="he-head text-2xl font-bold leading-7">{activas.length}</p>
                    <p className="text-xs text-slate-600 font-medium">Activas</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full whitespace-nowrap">
                  {conEnlace} con enlace Meet
                </span>
              </div>

              <div className="bg-white text-[#0b1c30] rounded-xl border-2 border-amber-300 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <IconArena className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="he-head text-2xl font-bold leading-7">{completadas}</p>
                    <p className="text-xs text-slate-600 font-medium">Completadas</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-full whitespace-nowrap">
                  {evaluaciones.length} en total
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== CONTENIDO: 2 COLUMNAS ===================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* ------------------- IZQUIERDA: ENTREVISTAS ------------------- */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="he-head text-xl font-bold tracking-[-0.01em] text-[#0b1c30]">
                Entrevistas Psicolaborales Programadas
              </h2>
              <span className="bg-white border border-slate-300 px-3.5 py-1.5 rounded-md text-sm font-semibold text-[#0b1c30] shadow-sm whitespace-nowrap">
                {evaluaciones.length} en total
              </span>
            </div>

            {entrevistasVisibles.map((e) => {
              const est = ESTADO_ESTILO[e.estado] || ESTADO_ESTILO.Agendada;
              const accion = accionPrincipal(e.estado);

              return (
                <article
                  key={e.id}
                  className="bg-white border-2 border-slate-200 rounded-xl px-5 py-4 shadow-sm hover:border-sky-300 transition"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="he-head text-lg font-bold tracking-[-0.01em] text-[#0b1c30]">{e.candidato}</h3>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${est.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${est.punto}`} />
                          {e.estado}
                        </span>
                      </div>
                      <p className="text-[15px] text-slate-700 font-medium flex flex-wrap items-center gap-x-2">
                        <span>{e.cargo}</span>
                        {e.rut && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                            <span className="text-xs text-slate-500 font-normal tabular-nums">RUT: {e.rut}</span>
                          </>
                        )}
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg px-6 py-2 text-center shrink-0 min-w-[110px]">
                      <span className="he-head text-2xl font-bold text-[#006398] tabular-nums">
                        {e.afinidad == null ? '—' : `${e.afinidad}%`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-300 text-slate-800 text-[13px] font-semibold px-3 py-1.5 rounded-md whitespace-nowrap tabular-nums">
                        <IconReloj className="w-4 h-4 text-sky-600" />
                        {e.hora} hrs
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[13px] font-semibold px-3 py-1.5 rounded-md border whitespace-nowrap ${
                          e.presencial
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-blue-50 border-blue-200 text-blue-700'
                        }`}
                      >
                        {e.presencial ? <IconEdificio className="w-4 h-4" /> : <IconVideo className="w-4 h-4" />}
                        {e.modalidad}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!e.presencial && e.enlaceMeet && (
                        <a
                          href={e.enlaceMeet}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-[#006398] border border-blue-200 text-[13px] font-bold rounded-md transition whitespace-nowrap"
                        >
                          <IconVideo />
                          Abrir Meet
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => irAEvaluacion(e)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#006398] hover:bg-[#004b73] text-white text-[13px] font-bold rounded-md shadow-sm transition whitespace-nowrap"
                      >
                        {accion.icono}
                        {accion.texto}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {entrevistasVisibles.length === 0 && (
              <div className="bg-white border-2 border-slate-200 rounded-xl py-12 text-center text-sm text-slate-500">
                {cargando ? (
                  'Cargando entrevistas…'
                ) : error ? (
                  <span className="text-rose-700">
                    {error}{' '}
                    <button type="button" onClick={cargar} className="font-semibold text-[#006398] hover:underline">
                      Reintentar
                    </button>
                  </span>
                ) : (
                  'No hay entrevistas programadas para este día.'
                )}
              </div>
            )}
          </div>

          {/* --------------- DERECHA: CALENDARIO Y AGENDA --------------- */}
          <div className="space-y-5">
            <div className="bg-white border-2 border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="he-head text-base font-bold text-[#0b1c30]">Agenda de Evaluaciones</h3>
                <div className="flex items-center gap-1 text-slate-600">
                  <button
                    type="button"
                    aria-label="Mes anterior"
                    onClick={() => cambiarMes(-1)}
                    className="p-1 rounded hover:bg-slate-100"
                  >
                    <IconFlecha dir="left" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mes siguiente"
                    onClick={() => cambiarMes(1)}
                    className="p-1 rounded hover:bg-slate-100"
                  >
                    <IconFlecha dir="right" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-100 border border-slate-200 rounded-md px-3 py-2">
                <span className="text-sm font-semibold text-[#0b1c30]">
                  {MESES[mesVisible.mes]} {mesVisible.anio}
                </span>
                <span className="text-xs font-bold text-[#006398]">Semana {semanaISO(fechaSelDate)}</span>
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center">
                {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((d) => (
                  <span key={d} className="text-sm font-bold text-slate-700 py-1.5">
                    {d}
                  </span>
                ))}

                {celdas.map((celda, idx) => {
                  const seleccionado = !celda.fuera && celda.clave === fechaSeleccionada;
                  const esHoy = !celda.fuera && celda.clave === hoy;
                  const esFinDeSemana = idx % 7 >= 5;
                  const estadoDia = !celda.fuera ? puntosPorDia[celda.dia] : null;

                  return (
                    <button
                      key={`${celda.fuera ? 'f' : 'a'}-${idx}`}
                      type="button"
                      disabled={celda.fuera}
                      onClick={() => setFechaSeleccionada(celda.clave)}
                      className={`mx-auto w-10 h-10 rounded-lg flex flex-col items-center justify-center text-[13px] transition ${
                        seleccionado
                          ? 'bg-[#0b2b49] text-white font-bold shadow'
                          : celda.fuera
                          ? 'text-slate-300 cursor-default'
                          : esHoy
                          ? 'ring-2 ring-[#006398] text-[#0b1c30] font-bold hover:bg-slate-100'
                          : esFinDeSemana
                          ? 'text-slate-400 hover:bg-slate-100'
                          : 'text-[#0b1c30] font-medium hover:bg-slate-100'
                      }`}
                    >
                      <span className="leading-none tabular-nums">{celda.dia}</span>
                      {estadoDia && <span className={`w-1.5 h-1.5 rounded-full mt-1 ${COLOR_PUNTO[estadoDia]}`} />}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 pt-3 border-t border-slate-200">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full ring-2 ring-[#006398]" /> Hoy
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> En curso
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-400" /> Agendada
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Completada
                </span>
              </div>
            </div>

            {/* Mini agenda del día */}
            <div className="bg-white border-2 border-slate-200 rounded-xl p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  Agenda: {fechaSelDate.getDate()} de {MESES[fechaSelDate.getMonth()]}
                  {etiquetaDia}
                </p>
                <span className="text-xs font-bold text-[#006398] bg-blue-100 border border-blue-200 px-2.5 py-0.5 rounded-md whitespace-nowrap">
                  {entrevistasVisibles.length} {entrevistasVisibles.length === 1 ? 'Cita' : 'Citas'}
                </span>
              </div>

              <div className="space-y-3">
                {entrevistasVisibles.map((e) => {
                  const est = ESTADO_ESTILO[e.estado] || ESTADO_ESTILO.Agendada;
                  return (
                    <div
                      key={e.id}
                      className={`bg-white border border-slate-200 border-l-4 ${est.borde} rounded-lg px-3.5 py-3 shadow-sm space-y-1`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="he-head text-sm font-bold text-[#0b1c30] leading-snug">{e.candidato}</span>
                        {e.estado === 'En curso' ? (
                          <span className="w-4 h-4 rounded-full border-2 border-emerald-500 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          </span>
                        ) : (
                          <IconReloj className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 font-medium">{e.cargo}</p>
                      <p className={`text-xs font-bold tabular-nums ${est.hora}`}>
                        {e.hora} ({e.modalidadCorta})
                      </p>
                    </div>
                  );
                })}

                {entrevistasVisibles.length === 0 && (
                  <p className="text-xs text-slate-500 text-center py-4">Sin citas para este día.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
