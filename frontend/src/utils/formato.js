export const DIAS_ALERTA = 7;

export const aLista = (d) => (Array.isArray(d) ? d : (d?.items ?? d?.data ?? d?.rows ?? []));

const pad = (n) => String(n).padStart(2, '0');

export const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const fechaInput = (f) => (f ? String(f).slice(0, 10) : '');

export const fechaSolo = (f) => {
  if (!f) return '—';
  const [y, m, d] = String(f).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
};

export const fechaHora = (f) =>
  f
    ? new Date(f).toLocaleString('es', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';

export const diasParaVencer = (f) => {
  const [y, m, d] = String(f).slice(0, 10).split('-').map(Number);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return Math.round((new Date(y, m - 1, d) - hoy) / 86400000);
};

export const calcularAlerta = (f) => {
  const dias = diasParaVencer(f);
  if (dias < 0) return 'vencido';
  return dias <= DIAS_ALERTA ? 'por_vencer' : 'ok';
};

export const numero = (n) => Number(n || 0).toLocaleString('es');