import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { postular } from '../services/solicitudes';
import { obtenerOferta } from '../services/ofertas';

// Imagen de fondo: debe estar en la carpeta /public
const FONDO_IMG = '/portada-home.jpg';
const MAX_CV = 5 * 1024 * 1024;

/* ------------------------------ RUT ------------------------------ */
const formatearRut = (valor) => {
  const limpio = valor.replace(/[^0-9kK]/g, '').toUpperCase().slice(0, 9);
  if (limpio.length <= 1) return limpio;
  const cuerpo = limpio.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cuerpo}-${limpio.slice(-1)}`;
};

const validarRut = (rut) => {
  const limpio = rut.replace(/[^0-9kK]/g, '').toUpperCase();
  if (limpio.length < 8) return false;
  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);

  let suma = 0;
  let multiplicador = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
  return dv === esperado;
};

const FAMILIAS_CARGO = [
  'Producción Agua Mar / Centros de Cultivo',
  'Procesamiento, Faena y Plantas',
  'Logística, Cadena de Suministro y Flota',
  'Calidad e Inocuidad',
  'Administrativo y Gestión de Personas',
];

/* ------------------------ FONDO CON IMAGEN ------------------------ */
const FondoAgua = () => (
  <>
    <div
      className="absolute inset-0 bg-cover bg-no-repeat"
      style={{ backgroundImage: `url('${FONDO_IMG}')`, backgroundPosition: 'center 40%' }}
    />
    <div
      className="absolute inset-0"
      style={{
        background:
          'linear-gradient(180deg, rgba(0,22,41,0.35) 0%, rgba(0,22,41,0.15) 50%, rgba(0,22,41,0.6) 100%)',
      }}
    />
  </>
);

export default function Formulario() {
  const { ofertaId } = useParams();
  const navigate = useNavigate();

  const [oferta, setOferta] = useState(null);
  const [nombre, setNombre] = useState('');
  const [rut, setRut] = useState('');
  const [rutTocado, setRutTocado] = useState(false);
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [familiaCargo, setFamiliaCargo] = useState('');
  const [nombreCargo, setNombreCargo] = useState('');
  const [archivo, setArchivo] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [enviadoExitosamente, setEnviadoExitosamente] = useState(false);

  const rutInvalido = rutTocado && rut.length > 0 && !validarRut(rut);

  // Si venimos desde una oferta, cargo y familia salen de ella
  useEffect(() => {
    if (!ofertaId) return;
    obtenerOferta(ofertaId)
      .then((o) => { if (o.publicada) setOferta(o); })
      .catch(() => {});
  }, [ofertaId]);

  const cargoFinal = oferta ? oferta.cargo : nombreCargo;
  const familiaFinal = oferta ? oferta.categoria : familiaCargo;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre || !rut || !email || !telefono || !familiaFinal || !cargoFinal) {
      alert('Por favor complete los campos obligatorios.');
      return;
    }
    if (!validarRut(rut)) {
      setRutTocado(true);
      alert('El RUT ingresado no es válido. Revise el número y el dígito verificador.');
      return;
    }
    if (!archivo) {
      alert('Adjunta tu currículum.');
      return;
    }
    if (archivo.size > MAX_CV) {
      alert('El CV no puede superar los 5 MB.');
      return;
    }

    setCargando(true);
    try {
      await postular(
        {
          nombrePostulante: nombre.trim(),
          correo: email.trim().toLowerCase(),
          rut,
          telefono: `+56${telefono.replace(/\s/g, '')}`,
          nombreCargo: cargoFinal,
          familiaCargo: familiaFinal,
          ofertaId: ofertaId ? Number(ofertaId) : null,
        },
        archivo
      );
      setEnviadoExitosamente(true);
    } catch (err) {
      const detalle = err.campos
        ? Object.entries(err.campos).map(([c, m]) => `${c}: ${m}`).join('\n')
        : err.status === 413
        ? 'El archivo es demasiado grande (máximo 5 MB).'
        : 'No se pudo enviar la postulación. Intenta nuevamente.';
      alert(detalle);
    } finally {
      setCargando(false);
    }
  };

  if (enviadoExitosamente) {
    return (
      <div className="relative min-h-screen w-full bg-[#001629] flex flex-col items-center justify-center p-6 overflow-hidden">
        <FondoAgua />
        <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 p-8 text-center flex flex-col gap-4">
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-2xl font-bold text-slate-900">¡Postulación Enviada!</h2>
          <p className="text-sm text-slate-600">
            Gracias <span className="font-semibold text-slate-800">{nombre}</span>. Tus antecedentes y currículum han sido registrados y enviados exitosamente al sistema de selección de AquaChile.
          </p>
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            <button
              onClick={() => navigate('/')}
              className="w-full bg-[#0a1b2a] hover:bg-slate-800 text-white font-bold text-sm py-3 rounded-xl transition-all shadow-md"
            >
              Volver a las convocatorias
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#001629] flex flex-col items-center justify-center p-6 overflow-hidden">
      <FondoAgua />

      <div className="relative z-10 w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[94vh] overflow-hidden">

        {/* ENCABEZADO FIJO */}
        <div className="p-8 pb-5 bg-white border-b border-slate-100 flex flex-col items-center text-center flex-shrink-0">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm mb-2">
            <span className="w-3.5 h-3.5 rounded-full bg-blue-600 inline-block"></span>
            AquaChile <span className="text-slate-500 font-normal">PERSONAS</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Postulación Laboral</h1>
          <p className="text-sm text-slate-500 mt-1">Complete sus antecedentes para postular</p>
        </div>

        {/* CUERPO CON SCROLL */}
        <div className="p-8 overflow-y-auto flex-1 space-y-5">
          <form id="solicitud-form" onSubmit={handleSubmit} className="flex flex-col gap-5">

            {/* Oferta seleccionada */}
            {oferta && (
              <div className="bg-[#eff4ff] border border-[#d3e4fe] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#006398]">Estás postulando a</p>
                  <p className="text-sm font-bold text-slate-900 truncate">{oferta.cargo}</p>
                  <p className="text-xs text-slate-600 truncate">{oferta.categoria} • {oferta.ubicacion}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="text-xs font-semibold text-blue-700 hover:underline shrink-0"
                >
                  Cambiar
                </button>
              </div>
            )}

            {/* Nombre */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-800">Nombre del Candidato *</label>
              <div className="relative">
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Juan Pérez Morales"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-[#f4f7fa] border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition-all placeholder:text-slate-400"
                />
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>

            {/* RUT */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-800">RUT *</label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  value={rut}
                  onChange={(e) => setRut(formatearRut(e.target.value))}
                  onBlur={() => setRutTocado(true)}
                  placeholder="Ej: 12.345.678-9"
                  required
                  aria-invalid={rutInvalido}
                  className={`w-full pl-10 pr-4 py-3 bg-[#f4f7fa] border rounded-xl text-sm text-slate-900 outline-none focus:bg-white transition-all placeholder:text-slate-400 tabular-nums ${
                    rutInvalido ? 'border-rose-500 focus:border-rose-500' : 'border-slate-200 focus:border-blue-600'
                  }`}
                />
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                </svg>
              </div>
              {rutInvalido && (
                <p className="text-xs font-medium text-rose-600">RUT no válido. Revise el número y el dígito verificador.</p>
              )}
            </div>

            {/* Correo */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-800">Correo Electrónico *</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ej: jperez@correo.com"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-[#f4f7fa] border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition-all placeholder:text-slate-400"
                />
                <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
            </div>

            {/* Teléfono */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-slate-800">Número de Teléfono *</label>
              <div className="relative flex items-center bg-[#f4f7fa] border border-slate-200 rounded-xl overflow-hidden focus-within:border-blue-600 focus-within:bg-white transition-all">
                <span className="pl-3.5 pr-2.5 text-sm text-slate-500 font-medium border-r border-slate-200 bg-slate-100 py-3">+56</span>
                <input
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="9 1234 5678"
                  required
                  className="w-full px-4 py-3 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Familia y cargo: solo si no viene de una oferta */}
            {!oferta && (
              <>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-800">Familia de Cargo *</label>
                  <div className="relative">
                    <select
                      value={familiaCargo}
                      onChange={(e) => setFamiliaCargo(e.target.value)}
                      required
                      className="w-full pl-4 pr-10 py-3 bg-[#f4f7fa] border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition-all appearance-none cursor-pointer"
                    >
                      <option value="">Seleccione una opción...</option>
                      {FAMILIAS_CARGO.map((f) => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                    <svg className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-bold text-slate-800">Nombre del Cargo *</label>
                  <input
                    type="text"
                    value={nombreCargo}
                    onChange={(e) => setNombreCargo(e.target.value)}
                    placeholder="Ej: Analista de Selección y DO"
                    required
                    className="w-full px-4 py-3 bg-[#f4f7fa] border border-slate-200 rounded-xl text-sm text-slate-900 outline-none focus:border-blue-600 focus:bg-white transition-all placeholder:text-slate-400"
                  />
                </div>
              </>
            )}

            {/* CV */}
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold text-slate-800">Currículum Vitae (CV) *</label>
                <span className="text-xs text-slate-400 font-medium">PDF, DOCX hasta 5MB</span>
              </div>

              <label className="border-2 border-dashed border-slate-200 hover:border-blue-600 bg-[#f4f7fa] rounded-xl p-3 flex items-center justify-between cursor-pointer transition-all">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <span className="text-sm font-bold text-blue-700 block">Seleccionar archivo</span>
                </div>
                <span className="text-sm text-slate-500 italic max-w-[160px] truncate">
                  {archivo ? archivo.name : 'Sin archivo'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files[0]) setArchivo(e.target.files[0]);
                  }}
                />
              </label>
            </div>

          </form>
        </div>

        {/* PIE */}
        <div className="p-8 pt-4 bg-white border-t border-slate-100 flex flex-col gap-4 flex-shrink-0">
          <div className="text-xs text-slate-500">
            Analizaremos tu currículum para orientar el proceso de selección. Puede tardar unos segundos.
          </div>

          <button
            type="submit"
            form="solicitud-form"
            disabled={cargando}
            className="w-full bg-[#0a1b2a] hover:bg-slate-800 text-white font-bold text-sm py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 disabled:bg-slate-500 cursor-pointer"
          >
            <span>{cargando ? 'Enviando y analizando CV…' : 'Enviar postulación'}</span>
            {!cargando && <span>→</span>}
          </button>
        </div>

      </div>

      <div className="relative z-10 mt-4 text-center text-xs text-white/80 flex gap-4">
        <span>Sistema Integrado AquaChile</span>
        <span>•</span>
        <span>Protocolo Confidencial</span>
      </div>
    </div>
  );
}
