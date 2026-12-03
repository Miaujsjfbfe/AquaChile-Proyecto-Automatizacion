export const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const hoyISO = () => iso(new Date());

const aDate = (fechaISO) => {
  const [y, m, d] = fechaISO.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const sumarDias = (fechaISO, n) => {
  const d = aDate(fechaISO);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const fechaLarga = (fechaISO, opts = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  aDate(fechaISO).toLocaleDateString('es-CL', opts);

const DIAS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
export const proximosDiasHabiles = (cantidad) => {
  const out = [];
  const d = new Date();
  while (out.length < cantidad) {
    if (d.getDay() % 6 !== 0) out.push({ iso: iso(d), dia: DIAS[d.getDay()], num: d.getDate() });
    d.setDate(d.getDate() + 1);
  }
  return out;
};