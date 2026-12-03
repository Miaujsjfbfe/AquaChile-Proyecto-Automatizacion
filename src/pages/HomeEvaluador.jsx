import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

/* ------------------------------------------------------------------ */
/*  Tipografías del sistema de diseño (Plus Jakarta Sans + Inter)      */
/*  Si ya las cargas en index.html puedes borrar este bloque.          */
/* ------------------------------------------------------------------ */
const FONTS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
.he-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; font-feature-settings: 'tnum' on, 'cv05' on; }
.he-head { font-family: 'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif; }
`;

// Imagen del banner: copia aqrecortado.jpg dentro de la carpeta /public
const BANNER_IMG = '/aqrecortado.jpg';

/* ------------------------------ DATOS ------------------------------ */
const AGENDA_SIMULADA = [
  {
    id: 'SOL-101',
    fecha: '2024-11-15',
    hora: '09:30 - 10:15',
    modalidad: 'Teams Remoto',
    modalidadCorta: 'Teams',
    candidato: 'Carlos Vidal Muñoz',
    rut: '15.728.409-3',
    cargo: 'Jefe de Centro',
    cargoCorto: 'Jefe de Centro',
    ubicacion: 'Aysén',
    estado: 'En curso',
    porcentaje: '88%',
    prueba: 'DISC D',
    driveUrl: 'https://drive.google.com',
  },
  {
    id: 'SOL-102',
    fecha: '2024-11-15',
    hora: '11:00 - 11:45',
    modalidad: 'Presencial (Box 3)',
    modalidadCorta: 'Presencial',
    candidato: 'Macarena Solís Almonacid',
    rut: '18.490.231-K',
    cargo: 'Técnico Acuícola',
    cargoCorto: 'Téc. Calidad',
    ubicacion: 'Calbuco',
    estado: 'Pendiente',
    porcentaje: '92%',
    prueba: 'DISC C',
    driveUrl: 'https://drive.google.com',
  },
  {
    id: 'SOL-103',
    fecha: '2024-11-15',
    hora: '15:30 - 16:15',
    modalidad: 'Teams Remoto',
    modalidadCorta: 'Teams',
    candidato: 'Rodrigo Henríquez Barrientos',
    rut: '16.912.834-8',
    cargo: 'Supervisor Mantenimiento',
    cargoCorto: 'Sup. Mantenimiento',
    ubicacion: 'Quellón',
    estado: 'Agendada',
    porcentaje: '79%',
    prueba: 'DISC S',
    driveUrl: 'https://drive.google.com',
  },
];

const FECHA_HOY = '2024-11-14'; // "hoy" real (banner y punto verde del calendario)
const FECHA_INICIAL = '2024-11-15'; // día seleccionado al cargar la página

// Puntos de color bajo cada día del calendario
const PUNTOS_CALENDARIO = {
  8: 'bg-slate-400',
  13: 'bg-[#006398]',
  14: 'bg-emerald-400',
  15: 'bg-sky-400',
  18: 'bg-amber-400',
};

// Noviembre 2024 empieza en viernes: 4 días de octubre al inicio y 1 de diciembre al final
const CELDAS_CALENDARIO = [
  ...[28, 29, 30, 31].map((dia) => ({ dia, mes: 'fuera' })),
  ...Array.from({ length: 30 }, (_, i) => ({ dia: i + 1, mes: 'actual' })),
  { dia: 1, mes: 'fuera' },
];

const claveFecha = (dia) => `2024-11-${String(dia).padStart(2, '0')}`;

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
    badge: 'bg-slate-100 text-slate-700 border-slate-300',
    punto: 'bg-slate-600',
    borde: 'border-l-slate-400',
    hora: 'text-slate-500',
  },
};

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
  const [fechaSeleccionada, setFechaSeleccionada] = useState(FECHA_INICIAL);

  const entrevistasVisibles = AGENDA_SIMULADA.filter((item) => item.fecha === fechaSeleccionada);

  const diaSeleccionado = Number(fechaSeleccionada.slice(-2));
  const etiquetaDia =
    fechaSeleccionada === FECHA_HOY
      ? ' (HOY)'
      : diaSeleccionado === Number(FECHA_HOY.slice(-2)) + 1
      ? ' (MAÑANA)'
      : '';

  // Botón principal de cada tarjeta según el estado de la entrevista
  const accionPrincipal = (estado) => {
    if (estado === 'En curso') return { texto: 'Entrar a Entrevista', icono: <IconVideo /> };
    if (estado === 'Pendiente') return { texto: 'Iniciar Entrevista', icono: <IconPlay className="w-3.5 h-3.5" /> };
    return { texto: 'Ver Pauta', icono: <IconCalendario /> };
  };

  return (
    <div className="he-root min-h-screen bg-[#eef2f7] text-[#0b1c30] flex flex-col">
      <style>{FONTS_CSS}</style>

      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-10 pt-6 pb-14 space-y-6">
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

          <div className="relative z-10 px-6 sm:px-8 pt-6 pb-6 space-y-4">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-2 bg-white/10 border border-white/25 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm whitespace-nowrap">
                <IconCalendario className="w-3.5 h-3.5" />
                Jueves, 14 de Noviembre
              </span>

              <h1 className="he-head text-3xl sm:text-4xl font-bold tracking-[-0.02em] leading-tight">
                ¡Buen día, Dra. Valentina! <span aria-hidden="true">👋</span>
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-3xl">
                Bienvenida a tu portal de gestión. Revisa entrevistas psicométricas programadas, expedientes clínicos e
                emite informes de idoneidad laboral con disponibilidad en tiempo real.
              </p>
            </div>

            {/* Tarjetas de métricas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
              {/* Métrica 1 */}
              <div className="bg-white text-[#0b1c30] rounded-xl border-2 border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-blue-100 text-[#002B49] flex items-center justify-center shrink-0">
                    <IconUsuarios className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="he-head text-2xl font-bold leading-7">3</p>
                    <p className="text-xs text-slate-600 font-medium">Hoy fijadas</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-blue-800 bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-full whitespace-nowrap">
                  100% cubiertas
                </span>
              </div>

              {/* Métrica 2 */}
              <div className="bg-white text-[#0b1c30] rounded-xl border-2 border-emerald-300 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <IconCheckCirculo className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="he-head text-2xl font-bold leading-7">7</p>
                    <p className="text-xs text-slate-600 font-medium">Activas (+2 listas)</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full whitespace-nowrap">
                  Baterías OK
                </span>
              </div>

              {/* Métrica 3 */}
              <div className="bg-white text-[#0b1c30] rounded-xl border-2 border-amber-300 px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <IconArena className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="he-head text-2xl font-bold leading-7">4</p>
                    <p className="text-xs text-slate-600 font-medium">En espera</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-full whitespace-nowrap">
                  CV por validar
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
              <div className="flex items-center gap-2.5 text-sm">
                <span className="font-semibold text-slate-700">Convocatoria:</span>
                <button
                  type="button"
                  className="bg-white border border-slate-300 px-3.5 py-1.5 rounded-md text-sm font-semibold text-[#0b1c30] shadow-sm hover:bg-slate-50 transition whitespace-nowrap"
                >
                  Todas las convocatorias ({AGENDA_SIMULADA.length})
                </button>
              </div>
            </div>

            {entrevistasVisibles.map((e) => {
              const est = ESTADO_ESTILO[e.estado] || ESTADO_ESTILO.Agendada;
              const accion = accionPrincipal(e.estado);
              const esRemoto = e.modalidad.toLowerCase().includes('teams');

              return (
                <article
                  key={e.id}
                  className="bg-white border-2 border-slate-200 rounded-xl px-5 py-4 shadow-sm hover:border-sky-300 transition"
                >
                  {/* Fila superior */}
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
                        <span>
                          {e.cargo} • {e.ubicacion}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-slate-300" />
                        <span className="text-xs text-slate-500 font-normal tabular-nums">RUT: {e.rut}</span>
                      </p>
                    </div>

                    {/* Porcentaje */}
                    <div className="bg-slate-50 border border-slate-200 rounded-lg px-6 py-2 text-center shrink-0 min-w-[110px]">
                      <span className="he-head text-2xl font-bold text-[#006398] tabular-nums">{e.porcentaje}</span>
                    </div>
                  </div>

                  {/* Fila inferior */}
                  <div className="mt-4 pt-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-300 text-slate-800 text-[13px] font-semibold px-3 py-1.5 rounded-md whitespace-nowrap tabular-nums">
                        <IconReloj className="w-4 h-4 text-sky-600" />
                        {e.hora} hrs
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-[13px] font-semibold px-3 py-1.5 rounded-md border whitespace-nowrap ${
                          esRemoto
                            ? 'bg-blue-50 border-blue-200 text-blue-700'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        }`}
                      >
                        {esRemoto ? <IconVideo className="w-4 h-4" /> : <IconEdificio className="w-4 h-4" />}
                        {e.modalidad}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/evaluacion/${e.id}`, { state: { entrevista: e } })}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#006398] hover:bg-[#004b73] text-white text-[13px] font-bold rounded-md shadow-sm transition whitespace-nowrap"
                    >
                      {accion.icono}
                      {accion.texto}
                    </button>
                  </div>
                </article>
              );
            })}

            {entrevistasVisibles.length === 0 && (
              <div className="bg-white border-2 border-slate-200 rounded-xl py-12 text-center text-sm text-slate-500">
                No hay entrevistas programadas para este día.
              </div>
            )}
          </div>

          {/* --------------- DERECHA: CALENDARIO Y AGENDA --------------- */}
          <div className="space-y-5">
            {/* Calendario */}
            <div className="bg-white border-2 border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="he-head text-base font-bold text-[#0b1c30]">Agenda de Evaluaciones</h3>
                <div className="flex items-center gap-1 text-slate-600">
                  <button type="button" aria-label="Mes anterior" className="p-1 rounded hover:bg-slate-100">
                    <IconFlecha dir="left" />
                  </button>
                  <button type="button" aria-label="Mes siguiente" className="p-1 rounded hover:bg-slate-100">
                    <IconFlecha dir="right" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-100 border border-slate-200 rounded-md px-3 py-2">
                <span className="text-sm font-semibold text-[#0b1c30]">Noviembre 2024</span>
                <span className="text-xs font-bold text-[#006398]">Semana 46</span>
              </div>

              <div className="grid grid-cols-7 gap-y-1 text-center">
                {['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((d) => (
                  <span key={d} className="text-sm font-bold text-slate-700 py-1.5">
                    {d}
                  </span>
                ))}

                {CELDAS_CALENDARIO.map((celda, idx) => {
                  const fuera = celda.mes === 'fuera';
                  const clave = claveFecha(celda.dia);
                  const seleccionado = !fuera && clave === fechaSeleccionada;
                  const esFinDeSemana = idx % 7 >= 5;
                  const punto = !fuera ? PUNTOS_CALENDARIO[celda.dia] : null;

                  return (
                    <button
                      key={`${celda.mes}-${celda.dia}`}
                      type="button"
                      disabled={fuera}
                      onClick={() => setFechaSeleccionada(clave)}
                      className={`mx-auto w-10 h-10 rounded-lg flex flex-col items-center justify-center text-[13px] transition ${
                        seleccionado
                          ? 'bg-[#0b2b49] text-white font-bold shadow'
                          : fuera
                          ? 'text-slate-300 cursor-default'
                          : esFinDeSemana
                          ? 'text-slate-400 hover:bg-slate-100'
                          : 'text-[#0b1c30] font-medium hover:bg-slate-100'
                      }`}
                    >
                      <span className="leading-none tabular-nums">{celda.dia}</span>
                      {punto && <span className={`w-1.5 h-1.5 rounded-full mt-1 ${punto}`} />}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 pt-3 border-t border-slate-200">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0b2b49]" /> Hoy
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> En Curso
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Agendada
                </span>
              </div>
            </div>

            {/* Mini agenda del día */}
            <div className="bg-white border-2 border-slate-200 rounded-xl p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  Agenda: {diaSeleccionado} de Noviembre{etiquetaDia}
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
                      <p className="text-xs text-slate-600 font-medium">
                        {e.cargoCorto} • {e.ubicacion}
                      </p>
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