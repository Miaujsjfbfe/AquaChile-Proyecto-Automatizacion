import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PSICOLOGOS_DISPONIBLES = [
  {
    id: 1,
    nombre: 'Dra. Camila Soto Ramos',
    sede: 'Puerto Montt',
    especialidad: 'Plantas & Procesos / Buceo',
    estado: 'Cupo hoy disponible',
  },
  {
    id: 2,
    nombre: 'Dra. Valentina Lagos',
    sede: 'Aysén',
    especialidad: 'Centros de Cultivo & Liderazgo',
    estado: 'Disponible',
  },
  {
    id: 3,
    nombre: 'Lic. Sebastián Valdés',
    sede: 'Quellón',
    especialidad: 'Mantenimiento & Flota',
    estado: 'Alta demanda',
  },
];

const DIAS_SEMANA = [
  { dia: 'LUN', fecha: 18, dispo: true },
  { dia: 'MAR', fecha: 19, dispo: true },
  { dia: 'MIÉ', fecha: 20, dispo: true, activo: true },
  { dia: 'JUE', fecha: 21, dispo: true },
  { dia: 'VIE', fecha: 22, dispo: true },
];

const HORARIOS_MANANA = [
  { hora: '09:00 - 10:00', ocupado: false },
  { hora: '10:30 - 11:30', ocupado: false, seleccionado: true },
  { hora: '12:00 - 13:00', ocupado: false },
];

const HORARIOS_TARDE = [
  { hora: '14:30 - 15:30', ocupado: false },
  { hora: '16:00 - 17:00', ocupado: true },
  { hora: '17:15 - 18:15', ocupado: false },
];

export default function AsignarPsicologo() {
  const navigate = useNavigate();
  const [psicologoSeleccionado, setPsicologoSeleccionado] = useState(PSICOLOGOS_DISPONIBLES[0].nombre);
  const [diaSeleccionado, setDiaSeleccionado] = useState(20);
  const [horarioSeleccionado, setHorarioSeleccionado] = useState('10:30 - 11:30');
  const [modalidad, setModalidad] = useState('Teams');
  const [notas, setNotas] = useState('');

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
            <button
              onClick={() => navigate('/postulante')}
              className="hover:text-[#006398] transition"
            >
              Nueva Solicitud
            </button>
            <span>&gt;</span>
            <span className="text-[#006398] font-semibold">Asignar Psicólogo y Horario</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0b1c30]">
                  Asignación de Psicólogo y Horario
                </h1>
                <span className="px-3 py-1 bg-[#dce9ff] text-[#00476e] text-xs font-bold rounded-full">
                  PASO 2 DE 2
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 pt-1">
                Seleccione el profesional evaluador y agende la fecha de la entrevista por competencias.
              </p>
            </div>
          </div>
        </div>

        {/* GRID PRINCIPAL: 2 COLUMNAS (8 COLS IZQ / 4 COLS DER) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* COLUMNA IZQUIERDA: FORMULARIO DE ASIGNACIÓN */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 shadow-md p-6 sm:p-8 space-y-8">
            
            {/* 1. SELECCIÓN DE PSICÓLOGO */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-5 bg-[#006398] rounded-full"></span>
                  <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">1. Selección de Psicólogo Evaluador</h2>
                </div>
                <span className="text-xs font-semibold text-slate-500">4 profesionales disponibles</span>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold text-[#0b1c30]">
                  PSICÓLOGO EVALUADOR ASIGNADO
                </label>
                
                <select
                  value={psicologoSeleccionado}
                  onChange={(e) => setPsicologoSeleccionado(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#eff4ff]/70 border border-[#d3e4fe] rounded-lg text-xs sm:text-sm font-semibold text-[#0b1c30] focus:bg-white focus:outline-none focus:border-[#0284c7] transition"
                >
                  {PSICOLOGOS_DISPONIBLES.map((psi) => (
                    <option key={psi.id} value={psi.nombre}>
                      {psi.nombre} — {psi.sede} ({psi.especialidad}) [{psi.estado}]
                    </option>
                  ))}
                </select>

                {/* Tarjeta de vista previa del psicólogo seleccionado */}
                <div className="bg-[#f8f9ff] border border-[#e5eeff] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#002b49] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {psicologoSeleccionado.split(' ').slice(1, 3).map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm text-[#0b1c30]">{psicologoSeleccionado}</p>
                        <span className="px-2 py-0.5 bg-white border border-slate-200 text-[#006398] text-[10px] font-bold rounded">
                          Puerto Montt
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        Especialidad: Plantas & Procesos / Buceo
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold rounded-full self-start sm:self-auto">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    Cupo hoy disponible
                  </span>
                </div>
              </div>
            </section>

            {/* 2. FECHA Y BLOQUE HORARIO */}
            <section className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-5 bg-[#006398] rounded-full"></span>
                  <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">2. Fecha y Bloque Horario</h2>
                </div>
                <span className="text-xs font-semibold text-[#006398]">{psicologoSeleccionado}</span>
              </div>

              {/* Selector de Días */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#0b1c30]">
                  SELECCIONE DÍA (NOVIEMBRE 2024)
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {DIAS_SEMANA.map((d) => {
                    const esActivo = diaSeleccionado === d.fecha;
                    return (
                      <button
                        key={d.fecha}
                        type="button"
                        onClick={() => setDiaSeleccionado(d.fecha)}
                        className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center transition shadow-2xs ${
                          esActivo
                            ? 'bg-[#001c33] text-white border-[#001c33] font-bold shadow'
                            : 'bg-white hover:bg-[#f8f9ff] text-[#0b1c30] border-slate-200'
                        }`}
                      >
                        <span className={`text-[10px] font-extrabold ${esActivo ? 'text-sky-300' : 'text-slate-400'}`}>
                          {d.dia}
                        </span>
                        <span className="text-lg font-black">{d.fecha}</span>
                        <span className={`w-1.5 h-1.5 rounded-full mt-1 ${esActivo ? 'bg-emerald-400' : 'bg-emerald-500'}`}></span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Jornada Mañana */}
              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <span>☼</span> JORNADA MAÑANA
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {HORARIOS_MANANA.map((h, i) => {
                    const seleccionado = horarioSeleccionado === h.hora;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setHorarioSeleccionado(h.hora)}
                        className={`px-4 py-2.5 rounded-lg border text-xs font-bold transition flex items-center justify-between ${
                          seleccionado
                            ? 'bg-[#002b49] text-white border-[#002b49] shadow-2xs'
                            : 'bg-white hover:bg-[#f8f9ff] text-[#0b1c30] border-slate-200'
                        }`}
                      >
                        <span>{h.hora}</span>
                        {seleccionado && <span>✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Jornada Tarde */}
              <div className="space-y-2 pt-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <span>☾</span> JORNADA TARDE
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {HORARIOS_TARDE.map((h, i) => {
                    const seleccionado = horarioSeleccionado === h.hora;
                    return (
                      <button
                        key={i}
                        type="button"
                        disabled={h.ocupado}
                        onClick={() => !h.ocupado && setHorarioSeleccionado(h.hora)}
                        className={`px-4 py-2.5 rounded-lg border text-xs font-bold transition flex items-center justify-between ${
                          h.ocupado
                            ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                            : seleccionado
                            ? 'bg-[#002b49] text-white border-[#002b49] shadow-2xs'
                            : 'bg-white hover:bg-[#f8f9ff] text-[#0b1c30] border-slate-200'
                        }`}
                      >
                        <span>{h.hora}</span>
                        {h.ocupado ? <span className="no-underline text-[10px] font-normal">(OCUPADO)</span> : seleccionado && <span>✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

            </section>

            {/* MODALIDAD DE ENTREVISTA */}
            <section className="space-y-3 pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-[#0b1c30]">
                MODALIDAD DE ENTREVISTA
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Opción Teams */}
                <div
                  onClick={() => setModalidad('Teams')}
                  className={`p-4 rounded-xl border cursor-pointer transition space-y-2 ${
                    modalidad === 'Teams'
                      ? 'bg-[#eff4ff]/60 border-[#0284c7] ring-2 ring-[#0284c7]/20 shadow-2xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={modalidad === 'Teams'}
                        onChange={() => setModalidad('Teams')}
                        className="text-[#0284c7] focus:ring-[#0284c7]"
                      />
                      <span className="font-bold text-sm text-[#0b1c30]">Videollamada Microsoft Teams</span>
                    </div>
                  </div>
                  <span className="inline-block px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded">
                    Recomendado faenas
                  </span>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    Enlace generado e integrado automáticamente a calendario.
                  </p>
                </div>

                {/* Opción Presencial */}
                <div
                  onClick={() => setModalidad('Presencial')}
                  className={`p-4 rounded-xl border cursor-pointer transition space-y-2 ${
                    modalidad === 'Presencial'
                      ? 'bg-[#eff4ff]/60 border-[#0284c7] ring-2 ring-[#0284c7]/20 shadow-2xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        checked={modalidad === 'Presencial'}
                        onChange={() => setModalidad('Presencial')}
                        className="text-[#0284c7] focus:ring-[#0284c7]"
                      />
                      <span className="font-bold text-sm text-[#0b1c30]">Presencial en Sede Operativa</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-snug pt-3">
                    Oficinas centrales Puerto Montt / Sala de evaluación.
                  </p>
                </div>

              </div>
            </section>

            {/* INSTRUCCIONES O NOTAS ESPECIALES */}
            <section className="space-y-2 pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-[#0b1c30]">
                INSTRUCCIONES O NOTAS ESPECIALES PARA EL EVALUADOR (OPCIONAL)
              </label>
              <textarea
                rows="3"
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Especifique si requiere énfasis en turno 7×7, faena aislada o competencias específicas de liderazgo en planta..."
                className="w-full p-3 bg-white border border-[#cbd5e1] rounded-lg text-xs text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:border-[#0284c7] transition"
              ></textarea>
            </section>

          </div>

          {/* COLUMNA DERECHA: RESUMEN DE ASIGNACIÓN */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/90 shadow-md p-6 space-y-5">
            
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                RESUMEN DE ASIGNACIÓN
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            </div>

            {/* Ficha del Candidato */}
            <div className="bg-[#f8f9ff] border border-[#e5eeff] rounded-xl p-4 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-lg bg-[#001629] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                MB
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="font-bold text-sm text-[#0b1c30] truncate">Matías Barrientos Krause</p>
                <p className="text-xs font-semibold text-[#006398] truncate">Analista Calidad - Planta Calbuco</p>
                <p className="text-[11px] text-slate-500 tabular-nums">RUT: 17.103.884-2</p>
              </div>
            </div>

            {/* Datos de Asignación */}
            <div className="space-y-3 text-xs divide-y divide-slate-100">
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">Evaluador:</span>
                <strong className="text-[#0b1c30] text-right">{psicologoSeleccionado}</strong>
              </div>
              <div className="flex justify-between pt-3">
                <span className="text-slate-500">Fecha & Hora:</span>
                <strong className="text-[#006398] text-right tabular-nums">Miércoles {diaSeleccionado} Noviembre, {horarioSeleccionado} hrs</strong>
              </div>
              <div className="flex justify-between pt-3">
                <span className="text-slate-500">Modalidad:</span>
                <strong className="text-[#0b1c30] text-right">{modalidad === 'Teams' ? 'Teams' : 'Presencial'}</strong>
              </div>
            </div>

            {/* Batería Asignada */}
            <div className="space-y-2 pt-2">
              <p className="text-xs font-medium text-slate-500">Batería Asignada:</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 bg-[#eff4ff] text-[#002b49] text-[11px] font-bold rounded-md">
                  Wonderlic (CI)
                </span>
                <span className="px-2.5 py-1 bg-[#eff4ff] text-[#002b49] text-[11px] font-bold rounded-md">
                  DISC Aqua
                </span>
                <span className="px-2.5 py-1 bg-[#dce9ff] text-[#00476e] text-[11px] font-bold rounded-md">
                  Zulliger
                </span>
              </div>
            </div>

            {/* Afinidad */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-500">Afinidad Perfil Crítico:</span>
                <span className="font-extrabold text-emerald-600 tabular-nums">95% Compatible</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '95%' }}></div>
              </div>
            </div>

            {/* Bloque Pre-evaluación IA */}
            <div className="bg-[#f8f9ff] border border-[#e5eeff] rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 text-[#006398] font-bold">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
                <span>Pre-evaluación IA AquaChile</span>
              </div>
              <p className="text-slate-600 leading-snug">
                Candidato con experiencia previa en microbiología de salmónidos y turno rotativo. Alto apego a normas de inocuidad y bioseguridad.
              </p>
            </div>

            {/* Footer y Botón de Confirmación */}
            <div className="pt-2 space-y-4">
              <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-3">
                <span>Solicitante: <strong className="text-[#0b1c30]">RRHH Operaciones</strong></span>
                <span className="font-bold text-[#0b1c30] tabular-nums">ID: #AQ-1040</span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/evaluaciones/dashboard')}
                className="w-full py-3 bg-[#001629] hover:bg-[#002b49] text-white text-xs font-bold rounded-lg transition shadow-md flex items-center justify-center gap-2"
              >
                <span>Confirmar Asignación y Agendar</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}