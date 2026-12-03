import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';

const POR_PAGINA = 5;

const FUENTE_TITULO = { fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif" };

/* ------------------------------------------------------------------ */
/* Datos iniciales (se usan si localStorage está vacío)                */
/* ------------------------------------------------------------------ */

const DATOS_INICIALES = [
  {
    id: 1042,
    rut: '15.824.912-8',
    candidato: 'Rodrigo Morales Valdés',
    email: 'r.morales.v@salmonchile.cl',
    telefono: '+56912345678',
    familiaCargo: 'Producción Agua Mar',
    cargo: 'Jefe Centro Cultivo Aysén',
    idoneidad: 92,
    estado: 'Estado 1: En Entrevista',
    evaluadorResponsable: 'Camila Soto R.',
    competencias: [
      { texto: 'Inglés B2', tono: 'azul' },
      { texto: 'Acuicultura', tono: 'gris' },
      { texto: 'Liderazgo', tono: 'gris' },
    ],
    fecha: '24 Oct 2024',
    hora: '09:45 hrs',
    driveFileUrl: '#',
  },
  {
    id: 1041,
    rut: '18.490.231-K',
    candidato: 'Francisca Palma Ojeda',
    email: 'f.palma.tec@outlook.com',
    telefono: '+56987654321',
    familiaCargo: 'Operaciones y Flota',
    cargo: 'Técnico Mantenimiento',
    idoneidad: 85,
    estado: 'Estado 0: Registrado',
    evaluadorResponsable: 'Asignar',
    competencias: [
      { texto: 'SAP PM', tono: 'azul' },
      { texto: 'Mecánica', tono: 'gris' },
    ],
    fecha: '22 Oct 2024',
    hora: '14:20 hrs',
    driveFileUrl: '#',
  },
  {
    id: 1040,
    rut: '17.103.884-2',
    candidato: 'Matías Barrientos Krause',
    email: 'mbarrientos@gmail.com',
    telefono: '+56911223344',
    familiaCargo: 'Calidad e Inocuidad',
    cargo: 'Analista Calidad',
    idoneidad: 95,
    estado: 'Completado / Idóneo',
    evaluadorResponsable: 'Andrés Vergara',
    competencias: [
      { texto: 'HACCP', tono: 'verde' },
      { texto: 'Inglés Avanzado', tono: 'azul' },
    ],
    fecha: '19 Oct 2024',
    hora: '11:10 hrs',
    driveFileUrl: '#',
  },
  {
    id: 1039,
    rut: '19.332.015-7',
    candidato: 'Cristóbal Toro Sanhueza',
    email: 'c.toro.calbuco@gmail.com',
    telefono: '+56955667788',
    familiaCargo: 'Procesamiento y Faena',
    cargo: 'Operador Planta Calbuco',
    idoneidad: 68,
    estado: 'Estado 0: Registrado',
    evaluadorResponsable: 'Camila Soto R.',
    competencias: [
      { texto: 'Faena Salmón', tono: 'gris' },
      { texto: 'Buenas Prácticas', tono: 'gris' },
    ],
    fecha: '18 Oct 2024',
    hora: '16:05 hrs',
    driveFileUrl: '#',
  },
  {
    id: 1038,
    rut: '14.770.432-3',
    candidato: 'Valeria Insunza L.',
    email: 'v.insunza@logistica-austral.cl',
    telefono: '+56933445566',
    familiaCargo: 'Cadena de Suministro',
    cargo: 'Subgerente Logística',
    idoneidad: 74,
    estado: 'Estado 1: En Entrevista',
    evaluadorResponsable: 'Andrés Vergara',
    competencias: [
      { texto: 'Supply Chain', tono: 'azul' },
      { texto: 'Inglés C1', tono: 'azul' },
    ],
    fecha: '15 Oct 2024',
    hora: '08:30 hrs',
    driveFileUrl: '#',
  },
];

/* ------------------------------------------------------------------ */
/* Estilos auxiliares                                                  */
/* ------------------------------------------------------------------ */

// Avatares con degradado (se asigna según el id)
const AVATARES = [
  { fondo: 'from-[#002b49] to-[#006398]', anillo: 'ring-blue-300' },
  { fondo: 'from-amber-600 to-orange-500', anillo: 'ring-amber-300' },
  { fondo: 'from-emerald-600 to-teal-500', anillo: 'ring-emerald-300' },
  { fondo: 'from-indigo-700 to-purple-600', anillo: 'ring-purple-300' },
  { fondo: 'from-cyan-700 to-blue-600', anillo: 'ring-cyan-300' },
];

const avatarDe = (id) => {
  const n = Number(id) || 0;
  return AVATARES[(((1042 - n) % 5) + 5) % 5];
};

const CHIPS = {
  azul: 'bg-blue-100 text-blue-700 border-blue-200 font-semibold',
  verde: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold',
  gris: 'bg-slate-100 text-slate-700 border-slate-200 font-medium',
};

const estiloCompat = (pct) => {
  if (pct >= 70) return { barra: 'from-emerald-500 to-teal-400', texto: 'text-emerald-800' };
  if (pct >= 40) return { barra: 'from-[#006398] to-cyan-500', texto: 'text-[#006398]' };
  return { barra: 'from-amber-500 to-orange-400', texto: 'text-amber-800' };
};

const obtenerIniciales = (nombre) =>
  nombre
    ? nombre
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'CD';

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

const PALABRAS_MENORES = ['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'a', 'al', 'con'];

const ACENTOS = {
  produccion: 'Producción',
  logistica: 'Logística',
  operacion: 'Operación',
  gestion: 'Gestión',
  mantencion: 'Mantención',
  tecnico: 'Técnico',
  ingenieria: 'Ingeniería',
  analisis: 'Análisis',
  administracion: 'Administración',
  psicologo: 'Psicólogo',
};

// "jefe de procesamiento" → "Jefe de Procesamiento"
const capitalizar = (texto) => {
  if (!texto) return '';
  return String(texto)
    .trim()
    .split(/\s+/)
    .map((palabra, i) => {
      const minuscula = palabra.toLowerCase();
      if (ACENTOS[minuscula]) return ACENTOS[minuscula];
      // Siglas cortas (SAP, PM, TI) se respetan
      if (palabra.length <= 3 && palabra === palabra.toUpperCase() && /[A-Z]/.test(palabra)) {
        return palabra;
      }
      if (i > 0 && PALABRAS_MENORES.includes(minuscula)) return minuscula;
      return minuscula.charAt(0).toUpperCase() + minuscula.slice(1);
    })
    .join(' ');
};

// "2026-11-05" → { fecha: "05 Nov 2026", hora: "" }
// "2026-11-05T14:30:00" → { fecha: "05 Nov 2026", hora: "14:30 hrs" }
const formatearFecha = (valor) => {
  if (!valor) return { fecha: '—', hora: '' };
  const texto = String(valor);

  const soloFecha = texto.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (soloFecha) {
    const [, anio, mes, dia] = soloFecha;
    return { fecha: `${dia} ${MESES[Number(mes) - 1] || mes} ${anio}`, hora: '' };
  }

  if (/^\d{4}-\d{2}-\d{2}[T ]/.test(texto)) {
    const f = new Date(texto);
    if (!Number.isNaN(f.getTime())) {
      return {
        fecha: `${String(f.getDate()).padStart(2, '0')} ${MESES[f.getMonth()]} ${f.getFullYear()}`,
        hora: `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')} hrs`,
      };
    }
  }

  // Ya viene formateada (ej. "24 Oct 2024")
  return { fecha: texto, hora: '' };
};

// Acepta lista de textos, lista de objetos { texto, tono } o un texto separado por comas
const normalizarCompetencias = (valor) => {
  if (!valor) return [];
  const lista = Array.isArray(valor) ? valor : String(valor).split(/[,;]/);
  return lista
    .map((c, i) =>
      typeof c === 'string' ? { texto: c.trim(), tono: i === 0 ? 'azul' : 'gris' } : c
    )
    .filter((c) => c && c.texto);
};

const esCompletado = (estado) =>
  estado?.includes('Completado') || estado?.includes('Idóneo');

const esEnProceso = (estado) =>
  estado?.includes('Entrevista') || estado?.includes('proceso');

// 1 2 3 … 10
const paginasVisibles = (actual, total) => {
  if (total <= 6) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, 2, actual - 1, actual, actual + 1, total]);
  const ordenadas = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const resultado = [];
  ordenadas.forEach((n, i) => {
    if (i > 0 && n - ordenadas[i - 1] > 1) resultado.push('…');
    resultado.push(n);
  });
  return resultado;
};

/* ------------------------------------------------------------------ */
/* Íconos inline                                                       */
/* ------------------------------------------------------------------ */

function Icono({ children, className = 'w-4 h-4', grosor = 2 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const IconoBuscar = (p) => (
  <Icono {...p} grosor={2.5}>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </Icono>
);
const IconoFiltro = (p) => (
  <Icono {...p} grosor={2.5}>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </Icono>
);
const IconoPersona = (p) => (
  <Icono {...p} grosor={2.5}>
    <circle cx="12" cy="7" r="3.5" />
    <path d="M5 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
  </Icono>
);
const IconoOjo = (p) => (
  <Icono {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icono>
);
const IconoCheckCirculo = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </Icono>
);
const IconoReloj = (p) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </Icono>
);
const IconoIdea = (p) => (
  <Icono {...p}>
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
    <path d="M9 18h6" />
    <path d="M10 22h4" />
  </Icono>
);
const IconoCerrar = (p) => (
  <Icono {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Icono>
);
const IconoImprimir = (p) => (
  <Icono {...p}>
    <path d="M6 9V2h12v7" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
  </Icono>
);
const IconoChevron = ({ direccion, ...p }) => (
  <Icono {...p}>{direccion === 'izq' ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}</Icono>
);

/* ------------------------------------------------------------------ */
/* Componente principal                                                */
/* ------------------------------------------------------------------ */

export default function Dashboard() {
  const [solicitudes, setSolicitudes] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('all');
  const [filtroPsicologo, setFiltroPsicologo] = useState('all');
  const [pagina, setPagina] = useState(1);
  const [expediente, setExpediente] = useState(null); // candidato mostrado en el modal "Ver"

  useEffect(() => {
    const guardados = JSON.parse(localStorage.getItem('aquachile_solicitudes') || '[]');

    if (guardados.length === 0) {
      localStorage.setItem('aquachile_solicitudes', JSON.stringify(DATOS_INICIALES));
      setSolicitudes(DATOS_INICIALES);
      return;
    }

    // Si un registro guardado es uno de los de prueba pero no trae los campos
    // nuevos (competencias, fecha, hora), los completamos desde los datos iniciales.
    setSolicitudes(
      guardados.map((item) => {
        const base = DATOS_INICIALES.find((d) => d.id === item.id);
        return base ? { ...base, ...item } : item;
      })
    );
  }, []);

  // Cerrar el modal con Escape
  useEffect(() => {
    if (!expediente) return undefined;
    const alPresionar = (e) => e.key === 'Escape' && setExpediente(null);
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [expediente]);

  // Filtrado reactivo
  const solicitudesFiltradas = solicitudes.filter((item) => {
    const texto = busqueda.toLowerCase();
    const coincideTexto =
      (item.candidato && item.candidato.toLowerCase().includes(texto)) ||
      (item.cargo && item.cargo.toLowerCase().includes(texto)) ||
      (item.rut && item.rut.toLowerCase().includes(texto));

    const estado = (item.estado || '').toLowerCase();
    const coincideEstado =
      filtroEstado === 'all' ||
      (filtroEstado === 'registrado' && (estado.includes('registrado') || estado.includes('creada'))) ||
      (filtroEstado === 'entrevista' && estado.includes('entrevista')) ||
      (filtroEstado === 'completado' && estado.includes('completado'));

    const evaluador = (item.evaluadorResponsable || '').toLowerCase();
    const sinAsignar = !evaluador || evaluador === 'asignar' || evaluador === 'sin asignar';
    const coincidePsicologo =
      filtroPsicologo === 'all' ||
      (filtroPsicologo === 'unassigned' && sinAsignar) ||
      (filtroPsicologo === 'camila' && evaluador.includes('camila')) ||
      (filtroPsicologo === 'andres' && (evaluador.includes('andrés') || evaluador.includes('andres'))) ||
      (filtroPsicologo === 'valentina' && evaluador.includes('valentina'));

    return coincideTexto && coincideEstado && coincidePsicologo;
  });

  // Paginación
  const totalPaginas = Math.max(1, Math.ceil(solicitudesFiltradas.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = (paginaActual - 1) * POR_PAGINA;
  const solicitudesPagina = solicitudesFiltradas.slice(inicio, inicio + POR_PAGINA);

  // Métricas
  const totalEnProceso = solicitudes.filter((s) => esEnProceso(s.estado)).length;
  const completadas = solicitudes.filter((s) => esCompletado(s.estado));
  const aptos = completadas.filter((s) => (s.idoneidad || 0) >= 70).length;
  const porcentajeAptos = completadas.length
    ? Math.round((aptos / completadas.length) * 100)
    : 0;

  const cambiar = (setter) => (e) => {
    setter(e.target.value);
    setPagina(1);
  };

  return (
    <div className="bg-[#eef2f6] min-h-screen font-sans text-slate-900 antialiased flex flex-col">
      <Navbar />

      <main className="w-full pt-1 pb-10 flex-1">
        <div className="w-full px-4 sm:px-8 py-6 flex flex-col gap-6">

          {/* ============ 1. BIENVENIDA ============ */}
          <section
            className="relative overflow-hidden w-full bg-white rounded-xl border-2 border-slate-200/90 p-6"
            style={{ boxShadow: '0 4px 16px -2px rgba(0,43,73,0.08), 0 2px 6px -1px rgba(0,43,73,0.04)' }}
          >
            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-cyan-500 via-[#006398] to-blue-700" />

            <div className="flex flex-col gap-1 pl-2">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-blue-50 to-cyan-50 text-[#006398] text-xs font-bold border border-blue-200 inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                  AquaChile Talent
                </span>
                <span className="text-xs text-slate-600 font-semibold flex items-center gap-1">
                  <IconoIdea className="w-[15px] h-[15px] text-[#006398]" />
                  Plataforma de Gestión Psicométrica
                </span>
              </div>

              <h1
                className="font-bold text-[28px] tracking-tight leading-tight"
                style={FUENTE_TITULO}
              >
                <span className="bg-gradient-to-r from-slate-950 via-[#002b49] to-[#006398] bg-clip-text text-transparent">
                  Panel Postulaciones
                </span>
              </h1>

              <p className="text-sm text-slate-700 max-w-2xl leading-relaxed mt-1 font-medium">
                Gestiona, supervisa y coordina el estado de las evaluaciones
                psicolaborales y entrevistas para los centros de cultivo y plantas
                de AquaChile.
              </p>
            </div>
          </section>

          {/* ============ 2. KPIs ============ */}
          <section
            className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-4 bg-white rounded-xl border-2 border-slate-200/90 text-sm"
            style={{ boxShadow: '0 4px 14px -2px rgba(0,43,73,0.07), 0 2px 6px -1px rgba(0,43,73,0.03)' }}
          >
            <div className="flex flex-col p-2 rounded-lg bg-blue-50/70 border border-blue-200">
              <span className="text-[11px] uppercase tracking-wider font-bold text-blue-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-700" />
                Total Evaluaciones
              </span>
              <span className="text-2xl font-bold text-slate-950 leading-tight mt-0.5" style={FUENTE_TITULO}>
                {solicitudes.length}
              </span>
            </div>

            <div className="flex flex-col p-2 rounded-lg bg-cyan-50/70 border border-cyan-200">
              <span className="text-[11px] uppercase tracking-wider font-bold text-cyan-800 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
                En Proceso / Entrevista
              </span>
              <span className="text-2xl font-bold text-slate-950 leading-tight mt-0.5" style={FUENTE_TITULO}>
                {totalEnProceso}
              </span>
            </div>

            <div className="flex flex-col p-2 rounded-lg bg-emerald-50/70 border border-emerald-300">
              <span className="text-[11px] uppercase tracking-wider font-bold text-emerald-800 flex items-center gap-1.5">
                <IconoCheckCirculo className="w-[15px] h-[15px] text-emerald-600" />
                Completadas
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl font-bold text-slate-950 leading-tight" style={FUENTE_TITULO}>
                  {completadas.length}
                </span>
                {completadas.length > 0 && (
                  <span className="text-xs font-bold text-emerald-700">({porcentajeAptos}% aptos)</span>
                )}
              </div>
            </div>

            <div className="flex flex-col p-2 rounded-lg bg-amber-50/70 border border-amber-200">
              <span className="text-[11px] uppercase tracking-wider font-bold text-amber-800 flex items-center gap-1.5">
                <IconoReloj className="w-[15px] h-[15px] text-amber-600" />
                Tiempo Promedio
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl font-bold text-slate-950 leading-tight" style={FUENTE_TITULO}>
                  3.2
                </span>
                <span className="text-xs font-semibold text-slate-700">días hábiles</span>
              </div>
            </div>
          </section>

          {/* ============ 3. BÚSQUEDA Y FILTROS ============ */}
          <section className="w-full flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2 p-2 bg-white rounded-xl border border-slate-200 shadow-sm">
            <div className="relative flex-1 min-w-[280px] bg-white rounded-xl border border-slate-300 shadow-sm transition-all focus-within:border-[#006398] focus-within:ring-2 focus-within:ring-[#006398]/20">
              <IconoBuscar className="w-5 h-5 text-[#006398] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={cambiar(setBusqueda)}
                placeholder="Buscar por candidato, RUT o cargo específico..."
                className="w-full pl-10 pr-4 py-2.5 bg-transparent rounded-xl text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <IconoFiltro className="w-[18px] h-[18px] text-[#006398]" />
              <select
                value={filtroEstado}
                onChange={cambiar(setFiltroEstado)}
                className="text-xs font-bold text-slate-900 bg-white border border-slate-800 rounded px-3 py-2.5 focus:outline-none cursor-pointer"
              >
                <option value="all">Todos los Estados</option>
                <option value="registrado">Registrado</option>
                <option value="entrevista">En Entrevista</option>
                <option value="completado">Completado / Idóneo</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <IconoPersona className="w-[18px] h-[18px] text-[#006398]" />
              <select
                value={filtroPsicologo}
                onChange={cambiar(setFiltroPsicologo)}
                className="text-xs font-bold text-slate-900 bg-white border border-slate-800 rounded px-3 py-2.5 focus:outline-none cursor-pointer"
              >
                <option value="all">Todos los Psicólogos</option>
                <option value="camila">Ps. Camila Soto R.</option>
                <option value="andres">Ps. Andrés Vergara</option>
                <option value="valentina">Dra. Valentina Lagos Schmidt</option>
                <option value="unassigned">Sin Asignar</option>
              </select>
            </div>
          </section>

          {/* ============ 4. TABLA ============ */}
          <section
            className="w-full bg-white rounded-xl border-2 border-slate-200/90 overflow-hidden flex flex-col p-4"
            style={{ boxShadow: '0 6px 20px -3px rgba(0,43,73,0.09), 0 3px 8px -2px rgba(0,43,73,0.05)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-100/80 border-b-2 border-slate-200 text-slate-700 uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-4 font-bold text-xs" scope="col">Candidato</th>
                    <th className="py-3.5 px-4 font-bold text-xs" scope="col">Cargo y Área</th>
                    <th className="py-3.5 px-4 font-bold text-xs text-center" scope="col">Compatibilidad</th>
                    <th className="py-3.5 px-4 font-bold text-xs" scope="col">Competencias</th>
                    <th className="py-3.5 px-4 font-bold text-xs" scope="col">Fecha Solicitud</th>
                    <th className="py-3.5 px-4 font-bold text-xs text-right pr-6" scope="col">Acciones</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 text-sm text-slate-900">
                  {solicitudesPagina.length > 0 ? (
                    solicitudesPagina.map((item) => {
                      const porcentaje = item.idoneidad || 85;
                      const compat = estiloCompat(porcentaje);
                      const avatar = avatarDe(item.id);
                      const competencias = normalizarCompetencias(item.competencias);
                      const { fecha, hora: horaFormateada } = formatearFecha(
                        item.fecha || item.fechaSolicitud
                      );
                      const hora = item.hora || horaFormateada;

                      return (
                        <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                          {/* Candidato */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-10 h-10 rounded-full bg-gradient-to-tr ${avatar.fondo} text-white flex items-center justify-center font-bold text-sm shrink-0 ring-2 ${avatar.anillo} shadow-sm`}
                              >
                                {obtenerIniciales(item.candidato)}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="font-bold text-slate-950 text-base">{item.candidato}</span>
                                <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                                  {item.rut && <span className="font-mono">{item.rut}</span>}
                                  {item.rut && item.email && <span>•</span>}
                                  {item.email && <span className="truncate">{item.email}</span>}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Cargo y área */}
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-950 text-base">{capitalizar(item.cargo)}</span>
                              <span className="text-sm text-slate-600 font-medium">{capitalizar(item.familiaCargo)}</span>
                            </div>
                          </td>

                          {/* Compatibilidad */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-2.5">
                              <div className="w-24 bg-slate-200 h-2.5 rounded-full overflow-hidden border border-slate-300">
                                <div
                                  className={`bg-gradient-to-r ${compat.barra} h-full rounded-full`}
                                  style={{ width: `${porcentaje}%` }}
                                />
                              </div>
                              <span className={`font-bold text-sm ${compat.texto}`}>{porcentaje}%</span>
                            </div>
                          </td>

                          {/* Competencias */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {competencias.length > 0 ? (
                                competencias.map((c) => (
                                  <span
                                    key={c.texto}
                                    className={`inline-flex items-center px-2 py-0.5 rounded text-xs border ${CHIPS[c.tono] || CHIPS.gris}`}
                                  >
                                    {c.texto}
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </div>
                          </td>

                          {/* Fecha */}
                          <td className="py-3.5 px-4">
                            <div className="flex flex-col">
                              <span className="font-semibold text-slate-900 text-sm">{fecha}</span>
                              {hora && <span className="text-xs text-slate-500">{hora}</span>}
                            </div>
                          </td>

                          {/* Acciones */}
                          <td className="py-3.5 px-4 text-right pr-6">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setExpediente(item)}
                                className="px-3.5 py-1.5 rounded-lg text-sm font-bold bg-blue-50/70 hover:bg-blue-100 text-[#006398] border border-blue-200 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <IconoOjo className="w-[18px] h-[18px]" />
                                <span>Ver</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="py-10 text-center text-slate-500 text-sm">
                        No se encontraron registros de postulaciones que coincidan con la búsqueda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pie: contador + paginación */}
            <div className="pt-4 px-2 flex flex-col sm:flex-row items-center justify-between gap-2 border-t-2 border-slate-100 mt-2">
              <span className="text-xs text-slate-700 font-medium">
                Mostrando{' '}
                <strong className="text-[#006398] font-bold">
                  {solicitudesFiltradas.length === 0 ? 0 : inicio + 1} a {inicio + solicitudesPagina.length}
                </strong>{' '}
                de <strong className="text-slate-950 font-bold">{solicitudesFiltradas.length}</strong>{' '}
                candidatos evaluados
              </span>

              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  title="Página anterior"
                  onClick={() => setPagina(Math.max(1, paginaActual - 1))}
                  disabled={paginaActual === 1}
                  className="p-1 text-slate-700 hover:text-[#006398] rounded transition-colors cursor-pointer disabled:text-slate-300 disabled:cursor-not-allowed"
                >
                  <IconoChevron direccion="izq" className="w-[18px] h-[18px]" />
                </button>

                {paginasVisibles(paginaActual, totalPaginas).map((p, i) =>
                  p === '…' ? (
                    <span key={`puntos-${i}`} className="px-1 text-slate-400 font-bold">...</span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPagina(p)}
                      className={`w-7 h-7 rounded-md font-bold flex items-center justify-center transition-colors cursor-pointer ${
                        p === paginaActual
                          ? 'bg-gradient-to-r from-[#006398] to-blue-600 text-white shadow-sm'
                          : 'text-slate-800 hover:bg-blue-50 hover:text-[#006398] border border-slate-200'
                      }`}
                    >
                      {p}
                    </button>
                  )
                )}

                <button
                  type="button"
                  title="Página siguiente"
                  onClick={() => setPagina(Math.min(totalPaginas, paginaActual + 1))}
                  disabled={paginaActual === totalPaginas}
                  className="p-1 text-slate-700 hover:text-[#006398] rounded transition-colors cursor-pointer disabled:text-slate-300 disabled:cursor-not-allowed"
                >
                  <IconoChevron direccion="der" className="w-[18px] h-[18px]" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ============ MODAL: EXPEDIENTE RESUMIDO ============ */}
      {expediente && (
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
          onClick={() => setExpediente(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto border border-slate-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div className="flex flex-col">
                <span className="text-lg text-slate-900 font-bold" style={FUENTE_TITULO}>
                  Expediente Psicolaboral Resumido
                </span>
                <span className="text-xs text-[#006398] font-semibold">
                  {expediente.candidato} (#AQ-{expediente.id})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setExpediente(null)}
                className="text-slate-400 hover:text-slate-700 p-1"
                aria-label="Cerrar"
              >
                <IconoCerrar className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex flex-col">
                <span className="text-xs text-slate-500">Compatibilidad</span>
                <span className="text-sm text-slate-950 font-bold mt-0.5" style={FUENTE_TITULO}>
                  {expediente.idoneidad || 85}%
                </span>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex flex-col">
                <span className="text-xs text-slate-500">Liderazgo y Equipos</span>
                <span className="text-sm text-[#006398] font-bold mt-0.5" style={FUENTE_TITULO}>
                  Nivel 4 / Avanzado
                </span>
              </div>
              <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg flex flex-col">
                <span className="text-xs text-slate-500">Tolerancia a Presión</span>
                <span className="text-sm text-slate-950 font-bold mt-0.5" style={FUENTE_TITULO}>
                  Percentil 88
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold text-slate-900">
                Conclusiones del Psicólogo Evaluador:
              </span>
              <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 p-4 rounded-lg leading-relaxed">
                Candidato muestra alto apego a normas de seguridad marítima, sólidas
                competencias para toma de decisiones bajo contingencias climáticas en
                centros de cultivo remotos y asertividad comunicacional. Cumple con la
                totalidad de los criterios exigidos para la posición.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setExpediente(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cerrar
              </button>
              <button
                type="button"
                className="flex items-center gap-1.5 px-4 py-2 text-xs bg-[#002b49] hover:bg-[#001629] text-white rounded-lg font-bold transition-colors"
              >
                <IconoImprimir className="w-4 h-4" />
                Descargar Dictamen Completo (PDF)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
