import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { listarOfertasPublicas } from '../services/ofertas';

const FONTS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');
.pe-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; font-feature-settings: 'tnum' on, 'cv05' on; }
.pe-head { font-family: 'Plus Jakarta Sans', 'Inter', ui-sans-serif, system-ui, sans-serif; }
`;

const BANNER_IMG = '/fondo_agua.jpg';
const COLOR_FONDO = '#f8f9ff';
const POR_PAGINA = 6;

/* ------------------------------ ICONOS ------------------------------ */
const ICONOS = {
  search: (<><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>),
  pin: (<><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>),
  clock: (<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  chevronLeft: <path d="m15 18-6-6 6-6" />,
  chevronRight: <path d="m9 18 6-6-6-6" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  sliders: <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4" />,
  refresh: (<><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></>),
  briefcase: (<><rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /></>),
  clipboard: (<><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></>),
  calendar: (<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
  building: (<><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4" /></>),
  laptop: (<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16" />),
  network: (<><rect x="16" y="16" width="6" height="6" rx="1" /><rect x="2" y="16" width="6" height="6" rx="1" /><rect x="9" y="2" width="6" height="6" rx="1" /><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8" /></>),
  badgeCheck: (<><path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" /><path d="m9 12 2 2 4-4" /></>),
};

const Icon = ({ name, className = 'w-4 h-4' }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
    {ICONOS[name]}
  </svg>
);

/* ------------------- FAMILIAS DE CARGO (colores) ------------------- */
const FAMILIAS = {
  operaciones: { label: 'Operaciones y Cultivo', chip: 'bg-cyan-50 text-cyan-700 border-cyan-200', modal: 'bg-sky-50 text-sky-700 border-sky-200', icono: 'text-cyan-600' },
  mantenimiento: { label: 'Mantenimiento y Flota', chip: 'bg-amber-50 text-amber-800 border-amber-200', modal: 'bg-blue-50 text-blue-700 border-blue-200', icono: 'text-amber-500' },
  calidad: { label: 'Calidad e Inocuidad', chip: 'bg-emerald-50 text-emerald-700 border-emerald-200', modal: 'bg-emerald-50 text-emerald-700 border-emerald-200', icono: 'text-emerald-600' },
  logistica: { label: 'Logística y Cadena de Suministro', chip: 'bg-indigo-50 text-indigo-700 border-indigo-200', modal: 'bg-indigo-50 text-indigo-700 border-indigo-200', icono: 'text-indigo-500' },
  salud: { label: 'Salud y Seguridad Ocupacional', chip: 'bg-purple-50 text-purple-700 border-purple-200', modal: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200', icono: 'text-purple-500' },
  tecnologia: { label: 'Tecnología e Innovación', chip: 'bg-sky-50 text-sky-700 border-sky-200', modal: 'bg-teal-50 text-teal-700 border-teal-200', icono: 'text-sky-500' },
};

const PALABRAS_FAMILIA = {
  operaciones: ['opera', 'produc', 'cultivo', 'proces', 'faena', 'planta'],
  mantenimiento: ['manten', 'mantenc', 'flota', 'mecan'],
  calidad: ['calid', 'inocu'],
  logistica: ['logist', 'cadena', 'suminis'],
  salud: ['salud', 'segur', 'prevenc'],
  tecnologia: ['tecnol', 'innov', 'sistem', 'informat'],
};

const normalizar = (t = '') =>
  String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const familiaDe = (categoria = '') => {
  const c = normalizar(categoria);
  return (
    Object.keys(PALABRAS_FAMILIA).find((k) => PALABRAS_FAMILIA[k].some((p) => c.includes(p))) || 'operaciones'
  );
};

const haceCuanto = (f) => {
  if (!f) return 'Publicado recientemente';
  const fechaStr = String(f).slice(0, 10);
  const dias = Math.floor((Date.now() - new Date(`${fechaStr}T00:00:00`).getTime()) / 86400000);
  if (Number.isNaN(dias) || dias <= 0) return 'Publicado hoy';
  if (dias < 7) return `Publicado hace ${dias} día${dias > 1 ? 's' : ''}`;
  return `Publicado hace ${Math.floor(dias / 7)} semana(s)`;
};

const ofertaAVacante = (o) => {
  const esRemota = o.modalidad === 'REMOTA';
  const pub = haceCuanto(o.fechaPublicacion);
  return {
    id: o.id,
    familia: familiaDe(o.categoria),
    titulo: o.cargo,
    descripcion: o.descripcion,
    modalidadTipo: esRemota ? 'Remota' : 'Presencial',
    modalidadLabel: esRemota ? 'Remota' : 'Presencial',
    modalidadIcono: esRemota ? 'laptop' : 'building',
    region: o.ubicacion || '',
    lugar: o.ubicacion || '',
    publicado: pub,
    esNueva: pub === 'Publicado hoy',
    detalle: { icono: 'clipboard', texto: (o.requisitos || '').slice(0, 60) },
    raw: o,
  };
};

const FILTROS_RAPIDOS = [
  { id: 'pm', label: 'Puerto Montt', test: (v) => v.lugar.includes('Puerto Montt') },
  { id: 'aysen', label: 'Aysén', test: (v) => v.lugar.includes('Aysén') },
  { id: 'mag', label: 'Magallanes', test: (v) => v.lugar.includes('Magallanes') },
];

const MODALIDADES = ['Presencial', 'Remota'];
const dinero = (n) => `$${Number(n).toLocaleString('es-CL')}`;

/* ------------------------- SELECT CON ÍCONO ------------------------- */
function CampoSelect({ icono, value, onChange, children, label }) {
  return (
    <div className="relative">
      <Icon name={icono} className="w-4 h-4 text-sky-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 appearance-none pl-10 pr-9 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 shadow-sm focus:outline-none focus:border-sky-600 focus:ring-[3px] focus:ring-sky-600/15 transition"
      >
        {children}
      </select>
      <Icon name="chevronDown" className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    </div>
  );
}

/* ----------------------- BLOQUE DE TEXTO DEL MODAL ----------------------- */
function Bloque({ titulo, texto }) {
  if (!texto) return null;
  return (
    <div className="space-y-1">
      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">{titulo}</h4>
      <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{texto}</p>
    </div>
  );
}

/* --------------------------- COMPONENTE --------------------------- */
export default function PortalEmpleos() {
  const navigate = useNavigate();
  const [vacantes, setVacantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [familia, setFamilia] = useState('Todas');
  const [modalidad, setModalidad] = useState('Todas');
  const [region, setRegion] = useState('Todas');
  const [filtroRapido, setFiltroRapido] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [detalle, setDetalle] = useState(null);

  const cargar = useCallback(() => {
    setCargando(true);
    setError(false);
    listarOfertasPublicas()
      .then((r) => {
        const lista = Array.isArray(r) ? r : [];
        setVacantes(lista.map(ofertaAVacante));
      })
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  useEffect(() => {
    if (!detalle) return undefined;
    const alPresionar = (e) => e.key === 'Escape' && setDetalle(null);
    window.addEventListener('keydown', alPresionar);
    return () => window.removeEventListener('keydown', alPresionar);
  }, [detalle]);

  const conReinicio = (setter) => (valor) => {
    setter(valor);
    setPagina(1);
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setFamilia('Todas');
    setModalidad('Todas');
    setRegion('Todas');
    setFiltroRapido(null);
    setPagina(1);
  };

  const regiones = [...new Set(vacantes.map((v) => v.lugar).filter(Boolean))].sort();

  const q = normalizar(busqueda.trim());
  const rapido = FILTROS_RAPIDOS.find((f) => f.id === filtroRapido);

  const vacantesFiltradas = vacantes.filter((v) => {
    const fam = FAMILIAS[v.familia] || FAMILIAS.operaciones;
    const texto = normalizar([v.titulo, v.descripcion, fam.label, v.lugar, v.detalle.texto].join(' '));
    return (
      (!q || texto.includes(q)) &&
      (familia === 'Todas' || v.familia === familia) &&
      (modalidad === 'Todas' || v.modalidadTipo === modalidad) &&
      (region === 'Todas' || v.lugar === region) &&
      (!rapido || rapido.test(v))
    );
  });

  const total = vacantesFiltradas.length;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const inicio = total === 0 ? 0 : (paginaActual - 1) * POR_PAGINA + 1;
  const fin = Math.min(paginaActual * POR_PAGINA, total);
  const vacantesPagina = vacantesFiltradas.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);

  return (
    <div className="pe-root min-h-screen text-[#0b1c30]" style={{ backgroundColor: COLOR_FONDO }}>
      <style>{FONTS_CSS}</style>

      {/* ============================ BANNER ============================ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-cover" style={{ backgroundImage: `url('${BANNER_IMG}')`, backgroundPosition: 'center 48%' }} />
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(90deg, rgba(0,43,73,0.82) 0%, rgba(0,43,73,0.55) 45%, rgba(0,43,73,0.15) 100%)' }}
        />
        <div
          className="absolute inset-0"
          style={{ background: `linear-gradient(180deg, rgba(0,22,41,0.35) 0%, rgba(0,22,41,0) 35%, ${COLOR_FONDO}00 55%, ${COLOR_FONDO} 100%)` }}
        />

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-10 pt-7 pb-14">
          <div className="flex flex-wrap items-center gap-2.5 text-white">
            <span className="inline-flex items-center gap-2 bg-white/10 border border-white/25 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm whitespace-nowrap">
              <Icon name="badgeCheck" className="w-3.5 h-3.5 text-sky-300" />
              AquaChile Talent • Oportunidades Laborales
            </span>
            <span className="inline-flex items-center gap-2 bg-white/10 border border-cyan-300/30 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider text-cyan-300 backdrop-blur-sm whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-300" />
              CONVOCATORIAS {new Date().getFullYear()}
            </span>
          </div>

          <div className="mt-4 flex flex-col lg:flex-row lg:items-end justify-between gap-5 text-white">
            <div className="space-y-2.5 max-w-3xl">
              <h1 className="pe-head text-3xl sm:text-5xl font-bold tracking-[-0.02em] leading-[1.1] drop-shadow-sm">
                Portal de Empleos y Oportunidades
              </h1>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-2xl">
                Descubre las vacantes disponibles en nuestros centros de cultivo, plantas de proceso y oficinas
                corporativas en la Patagonia chilena.
              </p>
            </div>

            <span className="self-start lg:self-end inline-flex items-center gap-2.5 bg-white text-[#0b1c30] px-4 py-2.5 rounded-lg text-sm font-bold shadow-lg whitespace-nowrap">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              {vacantes.length} vacantes activas
            </span>
          </div>

          {/* Panel de búsqueda */}
          <div className="mt-7 bg-white/95 backdrop-blur-md border border-white/60 rounded-2xl shadow-xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2.6fr_1.55fr_1fr_1fr] gap-3">
              <div className="relative">
                <Icon name="search" className="w-4 h-4 text-sky-700 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busqueda}
                  onChange={(e) => conReinicio(setBusqueda)(e.target.value)}
                  placeholder="Buscar por cargo, área o palabra clave..."
                  className="w-full h-11 pl-10 pr-4 bg-white border border-slate-200 rounded-lg text-sm text-[#0b1c30] placeholder-slate-500 shadow-sm focus:outline-none focus:border-sky-600 focus:ring-[3px] focus:ring-sky-600/15 transition"
                />
              </div>

              <CampoSelect icono="network" label="Familia de cargo" value={familia} onChange={conReinicio(setFamilia)}>
                <option value="Todas">Todas las Familias de Cargo</option>
                {Object.entries(FAMILIAS).map(([clave, f]) => (
                  <option key={clave} value={clave}>{f.label}</option>
                ))}
              </CampoSelect>

              <CampoSelect icono="clock" label="Modalidad" value={modalidad} onChange={conReinicio(setModalidad)}>
                <option value="Todas">Modalidad</option>
                {MODALIDADES.map((m) => (<option key={m} value={m}>{m}</option>))}
              </CampoSelect>

              <CampoSelect icono="pin" label="Ubicación" value={region} onChange={conReinicio(setRegion)}>
                <option value="Todas">Ubicación</option>
                {regiones.map((r) => (<option key={r} value={r}>{r}</option>))}
              </CampoSelect>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                  <Icon name="sliders" className="w-3.5 h-3.5" />
                  Filtros frecuentes:
                </span>
                {FILTROS_RAPIDOS.map((f) => {
                  const activo = filtroRapido === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => { setFiltroRapido(activo ? null : f.id); setPagina(1); }}
                      className={`px-3.5 py-1 rounded-full border text-[13px] font-medium transition ${
                        activo ? 'bg-[#002B49] border-[#002B49] text-white' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={limpiarFiltros}
                className="inline-flex items-center gap-2 text-[13px] font-medium text-slate-600 hover:text-[#006398] transition self-start sm:self-auto"
              >
                <Icon name="refresh" className="w-3.5 h-3.5" />
                Limpiar filtros
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ======================== CONVOCATORIAS ======================== */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-10 pt-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <h2 className="pe-head flex items-center gap-2.5 text-2xl font-bold tracking-[-0.01em] text-[#0b1c30]">
            <Icon name="briefcase" className="w-6 h-6 text-[#006398]" />
            Convocatorias Abiertas para Selección
          </h2>
          <span className="text-sm font-medium text-slate-600">
            {total === 0 ? 'Sin resultados' : `Visualizando ${inicio} - ${fin} de ${total} convocatorias`}
          </span>
        </div>

        {cargando ? (
          <div className="bg-white border border-slate-200 rounded-xl py-14 text-center text-sm text-slate-600">
            Cargando convocatorias…
          </div>
        ) : error ? (
          <div className="bg-white border border-rose-200 rounded-xl py-14 text-center space-y-3">
            <p className="text-sm text-rose-700">
              No pudimos cargar las convocatorias. Intenta nuevamente en unos minutos.
            </p>
            <button
              type="button"
              onClick={cargar}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#006398] hover:underline"
            >
              <Icon name="refresh" className="w-3.5 h-3.5" />
              Reintentar
            </button>
          </div>
        ) : vacantesPagina.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {vacantesPagina.map((v) => {
              const fam = FAMILIAS[v.familia];
              return (
                <article
                  key={v.id}
                  className="flex flex-col bg-white border border-slate-200/80 rounded-xl p-6 shadow-[0_1px_3px_rgba(0,43,73,0.06)] hover:shadow-[0_8px_20px_-6px_rgba(0,43,73,0.15)] hover:border-sky-200 transition"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-tight ${fam.chip}`}>
                      {fam.label}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-tight whitespace-nowrap ${fam.modal}`}>
                      <Icon name={v.modalidadIcono} className="w-3 h-3" />
                      {v.modalidadLabel}
                    </span>
                  </div>

                  <h3 className="pe-head mt-4 text-xl font-bold leading-snug tracking-[-0.01em] text-[#0b1c30]">{v.titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">{v.descripcion}</p>

                  <ul className="mt-4 space-y-2 text-[13px]">
                    <li className="flex items-center gap-2.5 font-medium text-slate-800">
                      <Icon name="pin" className={`w-4 h-4 shrink-0 ${fam.icono}`} />
                      {v.lugar}
                    </li>
                    <li className="flex items-center gap-2.5 text-slate-500">
                      <Icon name={v.esNueva ? 'calendar' : 'clock'} className={`w-4 h-4 shrink-0 ${fam.icono}`} />
                      {v.esNueva ? (
                        <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          {v.publicado}
                        </span>
                      ) : (
                        v.publicado
                      )}
                    </li>
                    {v.detalle.texto && (
                      <li className="flex items-center gap-2.5 text-slate-500">
                        <Icon name={v.detalle.icono} className={`w-4 h-4 shrink-0 ${fam.icono}`} />
                        <span className="truncate">{v.detalle.texto}</span>
                      </li>
                    )}
                  </ul>

                  <div className="mt-auto pt-6">
                    <div className="grid grid-cols-[1.85fr_1fr] gap-3 pt-5 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => navigate(`/postular/${v.id}`)}
                        className="h-10 rounded-md bg-gradient-to-r from-[#0369a1] to-[#0e7490] text-white text-sm font-semibold shadow-sm hover:brightness-110 transition whitespace-nowrap"
                      >
                        Postular ahora
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetalle(v)}
                        className="h-10 rounded-md bg-[#eaf2fd] text-slate-700 text-sm font-semibold hover:bg-[#dce9ff] transition whitespace-nowrap"
                      >
                        Ver detalles
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl py-14 text-center space-y-3">
            <p className="text-sm text-slate-600">
              {vacantes.length === 0
                ? 'Por ahora no hay convocatorias abiertas.'
                : 'No encontramos convocatorias con los filtros seleccionados.'}
            </p>
            {vacantes.length > 0 && (
              <button type="button" onClick={limpiarFiltros} className="text-sm font-semibold text-[#006398] hover:underline">
                Limpiar filtros
              </button>
            )}
          </div>
        )}

        {/* Paginación */}
        {total > 0 && (
          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-sm text-slate-600">
              Mostrando <strong className="text-[#0b1c30]">{inicio}</strong> a{' '}
              <strong className="text-[#0b1c30]">{fin}</strong> de <strong className="text-[#0b1c30]">{total}</strong> puestos
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Página anterior"
                disabled={paginaActual === 1}
                onClick={() => setPagina(paginaActual - 1)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent transition"
              >
                <Icon name="chevronLeft" />
              </button>

              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === paginaActual ? 'page' : undefined}
                  onClick={() => setPagina(n)}
                  className={`w-10 h-10 rounded-md text-sm font-semibold tabular-nums transition ${
                    n === paginaActual ? 'bg-[#002B49] text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {n}
                </button>
              ))}

              <button
                type="button"
                aria-label="Página siguiente"
                disabled={paginaActual === totalPaginas}
                onClick={() => setPagina(paginaActual + 1)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent transition"
              >
                <Icon name="chevronRight" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ============================ MODAL DETALLE ============================ */}
      {detalle && (
        <div
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
          onClick={() => setDetalle(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto border border-slate-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <h3 className="pe-head text-xl font-bold text-[#0b1c30]">{detalle.titulo}</h3>
                <p className="text-sm text-slate-600 mt-1">
                  {detalle.lugar} • {detalle.modalidadLabel}
                  {detalle.raw.cupos ? ` • ${detalle.raw.cupos} cupo${detalle.raw.cupos > 1 ? 's' : ''}` : ''}
                </p>
              </div>
              <button type="button" onClick={() => setDetalle(null)} aria-label="Cerrar" className="text-slate-400 hover:text-slate-700 p-1">
                <Icon name="close" className="w-6 h-6" />
              </button>
            </div>

            <Bloque titulo="Descripción" texto={detalle.raw.descripcion} />
            <Bloque titulo="Funciones" texto={detalle.raw.funciones} />
            <Bloque titulo="Requisitos" texto={detalle.raw.requisitos} />
            <Bloque titulo="Beneficios" texto={detalle.raw.beneficios} />
            {(detalle.raw.sueldoMin || detalle.raw.sueldoMax) && (
              <Bloque
                titulo="Renta"
                texto={
                  detalle.raw.sueldoMin && detalle.raw.sueldoMax
                    ? `${dinero(detalle.raw.sueldoMin)} – ${dinero(detalle.raw.sueldoMax)}`
                    : dinero(detalle.raw.sueldoMin || detalle.raw.sueldoMax)
                }
              />
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
              <button type="button" onClick={() => setDetalle(null)} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition">
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => navigate(`/postular/${detalle.id}`)}
                className="px-5 py-2 text-sm font-semibold text-white rounded-lg bg-gradient-to-r from-[#0369a1] to-[#0e7490] hover:brightness-110 transition"
              >
                Postular ahora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}