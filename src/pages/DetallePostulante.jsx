import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { obtenerSolicitud } from '../services/solicitudes';

export default function DetallePostulante() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [sol, setSol] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let vivo = true;
    const cargar = () =>
      obtenerSolicitud(id)
        .then((s) => vivo && setSol(s))
        .catch((e) => vivo && setError(e.message || 'No se pudo cargar la postulación'));
    cargar();
    // si el análisis IA sigue pendiente, vuelve a consultar
    const t = setInterval(() => {
      if (sol?.analisisIaEstado === 'PENDIENTE') cargar();
    }, 5000);
    return () => { vivo = false; clearInterval(t); };
  }, [id, sol?.analisisIaEstado]);

  if (error) return <div className="p-8 text-rose-700">{error}</div>;
  if (!sol) return <div className="p-8 text-slate-500">Cargando postulación…</div>;

  const c = sol.candidato || {};
  const iniciales = (c.nombre || '').split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase();
  const driveUrl = sol.carpetaId ? `https://drive.google.com/drive/folders/${sol.carpetaId}` : null;
  // ...el return con el JSX
  return (
    <div className="min-h-screen bg-[#eaf0f8] text-[#0b1c30] font-sans py-6 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* BREADCRUMB Y TÍTULO PRINCIPAL */}
        <div className="space-y-1.5">
          <nav className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <button
              onClick={() => navigate('/evaluaciones/dashboard')}
              className="hover:text-[#006398] transition"
            >
              Gestión
            </button>
            <span>&gt;</span>
            <span className="text-[#006398] font-semibold">Nueva Solicitud</span>
            <span>&gt;</span>
          </nav>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0b1c30]">
            Nueva Solicitud de Evaluación Psicolaboral
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Revise los datos para iniciar el proceso de asignar una evaluación.
          </p>
        </div>

        {/* GRID PRINCIPAL: 2 COLUMNAS (IZQUIERDA 8 COLS, DERECHA 4 COLS) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* COLUMNA IZQUIERDA: FORMULARIO PRINCIPAL */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 shadow-md p-6 sm:p-8 space-y-8">
            
            {/* SECCIÓN 1: DATOS DEL POSTULANTE */}
            <section className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="w-1.5 h-5 bg-[#006398] rounded-full"></span>
                <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">1. Datos del Postulante</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Nombre Completo */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0b1c30]">
                    Nombre Completo del Candidato <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-medium text-[#0b1c30] focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                    />
                  </div>
                </div>

                {/* RUT */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0b1c30]">
                    RUT / Cédula de Identidad <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <circle cx="9" cy="10" r="2" />
                      <line x1="15" y1="8" x2="18" y2="8" />
                      <line x1="15" y1="12" x2="18" y2="12" />
                      <line x1="7" y1="16" x2="17" y2="16" />
                    </svg>
                    <input
                      type="text"
                      name="rut"
                      value={formData.rut}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-medium text-[#0b1c30] tabular-nums focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                    />
                  </div>
                </div>

                {/* Correo Electrónico */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0b1c30]">
                    Correo Electrónico de Contacto <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-medium text-[#0b1c30] focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                    />
                  </div>
                </div>

                {/* Teléfono Móvil */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0b1c30]">
                    Teléfono Móvil <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="7" y="2" width="10" height="20" rx="2" ry="2" />
                      <line x1="12" y1="18" x2="12.01" y2="18" />
                    </svg>
                    <input
                      type="text"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-medium text-[#0b1c30] tabular-nums focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                    />
                  </div>
                </div>

              </div>
            </section>

            {/* SECCIÓN 2: PUESTO DE TRABAJO */}
            <section className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="w-1.5 h-5 bg-[#006398] rounded-full"></span>
                <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">2. Puesto de Trabajo</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Familia de Cargo */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0b1c30]">
                    Familia de Cargo <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="3" y="3" width="7" height="7" />
                      <rect x="14" y="3" width="7" height="7" />
                      <rect x="14" y="14" width="7" height="7" />
                      <path d="M6.5 10v4a3.5 3.5 0 003.5 3.5h4" />
                    </svg>
                    <select
                      name="familiaCargo"
                      value={formData.familiaCargo}
                      onChange={handleChange}
                      className="w-full pl-10 pr-8 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-medium text-[#0b1c30] focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                    >
                      <option value="Cultivo y Agua de Mar">Cultivo y Agua de Mar</option>
                      <option value="Planta de Proceso">Planta de Proceso</option>
                      <option value="Mantenimiento y Flota">Mantenimiento y Flota</option>
                      <option value="Calidad e Inocuidad">Calidad e Inocuidad</option>
                    </select>
                  </div>
                </div>

                {/* Nombre del Cargo */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0b1c30]">
                    Nombre del Cargo Solicitado <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                      <path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
                    </svg>
                    <input
                      type="text"
                      name="nombreCargo"
                      value={formData.nombreCargo}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-medium text-[#0b1c30] focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                    />
                  </div>
                </div>

                {/* Sede / Localidad Operativa */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#0b1c30]">
                    Sede / Localidad Operativa <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <svg className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <select
                      name="sede"
                      value={formData.sede}
                      onChange={handleChange}
                      className="w-full pl-10 pr-8 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-medium text-[#0b1c30] focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                    >
                      <option value="Aysén (Centros Fiordo y Melinka)">Aysén (Centros Fiordo y Melinka)</option>
                      <option value="Puerto Montt (Casa Matriz)">Puerto Montt (Casa Matriz)</option>
                      <option value="Calbuco (Planta Proceso)">Calbuco (Planta Proceso)</option>
                      <option value="Quellón (Base Operativa)">Quellón (Base Operativa)</option>
                    </select>
                  </div>
                </div>

              </div>
            </section>

            {/* SECCIÓN 3: CURRÍCULUM */}
            <section className="space-y-4 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-5 bg-[#006398] rounded-full"></span>
                  <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">3. Currículum</h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#006398] bg-[#eff4ff] border border-[#d3e4fe] px-3 py-1 rounded-full">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Documento Verificado
                </span>
              </div>

              {/* Caja de Archivo PDF */}
              <div className="bg-[#f8f9ff] border border-[#d3e4fe] rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#0b1c30]">CV_Valentina_Morales_2025.pdf</span>
                      <span className="text-[11px] font-bold text-[#006398] bg-[#cfe5ff] px-2 py-0.5 rounded">
                        1.8 MB
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#006398]">
                      <span>•</span>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>Disponible</span>
                    </div>
                  </div>

                  {/* Botones de Acción de Archivo */}
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href="https://drive.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#dce9ff] hover:bg-[#cfe5ff] text-[#002b49] text-xs font-bold rounded-lg transition"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                      </svg>
                      Ver CV en Google Drive
                    </a>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#001629] hover:bg-[#002b49] text-white text-xs font-bold rounded-lg transition shadow-2xs"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                      Vista Previa
                    </button>
                    <button
                      type="button"
                      title="Descargar PDF"
                      className="p-2 text-[#002b49] hover:bg-slate-200/70 rounded-lg transition"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Barra de sincronización Drive */}
                <div className="bg-white border border-slate-200/80 rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#006398] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <span>Sincronizado automáticamente desde el repositorio de postulaciones AquaChile Talent</span>
                  </div>
                  <span className="font-bold text-[#0b1c30] tabular-nums">ID Doc: #CV-2025-VM</span>
                </div>
              </div>
            </section>

            {/* AVISO INFORMATIVO AZUL */}
            <div className="bg-[#eff4ff] border border-[#d3e4fe] rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-[#0b1c30]">
              <div className="w-5 h-5 rounded-full bg-[#006398] text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                i
              </div>
              <span>Derivación automática al equipo de Selección y asignación de pruebas tras el envío.</span>
            </div>

            {/* BOTONERA INFERIOR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/evaluaciones/dashboard')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#dce9ff] hover:bg-[#cfe5ff] text-[#002b49] text-xs font-bold rounded-lg transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Guardar Borrador
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/evaluaciones/dashboard')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-rose-50 text-rose-700 border border-slate-200 hover:border-rose-200 text-xs font-bold rounded-lg transition"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1a6 6 0 00-6-6zM21 12h-6" />
                  </svg>
                  Rechazar Candidato
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/evaluacion/${id || 'SOL-1042'}`)}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#001629] hover:bg-[#002b49] text-white text-xs font-bold rounded-lg transition shadow-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Siguiente
              </button>
            </div>

          </div>

          {/* COLUMNA DERECHA: RESUMEN DE EVALUACIÓN + IA */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 shadow-md p-6 space-y-5">
            
            {/* Encabezado lateral */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                RESUMEN DE EVALUACIÓN
              </span>
              <span className="w-2 h-2 rounded-full bg-[#006398]"></span>
            </div>

            {/* Ficha compacta del candidato */}
            <div className="bg-[#f8f9ff] border border-[#e5eeff] rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-lg bg-[#001629] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                {iniciales || 'VM'}
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="font-bold text-sm text-[#0b1c30] truncate">{formData.nombre}</p>
                <p className="text-xs font-semibold text-[#006398] truncate">{formData.nombreCargo}</p>
                <p className="text-[11px] text-slate-500 tabular-nums">RUT: {formData.rut}</p>
              </div>
            </div>

            {/* Batería Asignada */}
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-500">Batería Asignada:</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 bg-[#eff4ff] text-[#002b49] text-[11px] font-bold rounded-md">
                  Wonderlic (CI)
                </span>
                <span className="px-2.5 py-1 bg-[#eff4ff] text-[#002b49] text-[11px] font-bold rounded-md">
                  DISC Aqua
                </span>
                <span className="px-2.5 py-1 bg-[#dce9ff] text-[#00476e] text-[11px] font-bold rounded-md">
                  Aislamiento & Altamar
                </span>
                <span className="px-2.5 py-1 bg-[#eff4ff] text-[#002b49] text-[11px] font-bold rounded-md">
                  Zulliger (Liderazgo)
                </span>
              </div>
            </div>

            {/* Barra de Afinidad */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-500">Afinidad con Perfil Crítico:</span>
                <span className="font-extrabold text-[#006398] tabular-nums">94%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#005a92] rounded-full" style={{ width: '94%' }}></div>
              </div>
            </div>

            {/* Bloque Resumido con IA */}
            <div className="bg-[#f8f9ff] border border-[#e5eeff] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#dce9ff] text-[#00476e] text-[11px] font-bold rounded-full">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                  Resumido con IA
                </span>
                <span className="px-2.5 py-1 bg-white border border-slate-200 text-[#0b1c30] text-[11px] font-extrabold rounded-full shadow-2xs">
                  Score CV: A+
                </span>
              </div>

              <div className="space-y-2 text-xs text-[#0b1c30]">
                <div className="bg-white border border-slate-200/80 rounded-lg p-3 flex items-start gap-2.5 shadow-2xs">
                  <svg className="w-4 h-4 text-[#006398] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="leading-snug">Ing. en Acuicultura con 7+ años liderando centros de salmónidos en Aysén.</span>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-lg p-3 flex items-start gap-2.5 shadow-2xs">
                  <svg className="w-4 h-4 text-[#006398] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="leading-snug">Certificación DGTM vigente y manejo de bioseguridad en ciclo completo.</span>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-lg p-3 flex items-start gap-2.5 shadow-2xs">
                  <svg className="w-4 h-4 text-[#006398] shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="leading-snug">Experiencia en pontón 14×14, gestión de fotoperíodo y alimentación remota.</span>
                </div>
              </div>
            </div>

            {/* Pie del Resumen */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Solicitante: <strong className="text-[#0b1c30]">RRHH Operaciones</strong></span>
              <span className="font-bold text-[#0b1c30] tabular-nums">ID: #PRE-2025-092</span>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}