import { query } from '../config/db.js';

const correr = (cliente) => (texto, parametros) => (cliente ? cliente.query(texto, parametros) : query(texto, parametros));

const seleccionEntregas = `
  SELECT e.id, e.cantidad, e.observacion, e.fecha_entrega, e.solicitud_id,
         e.beneficiario_id, b.nombre AS familia,
         e.donacion_id, d.producto, d.unidad,
         e.voluntario_id, (u.nombre || ' ' || u.apellido) AS voluntario
  FROM entregas e
  JOIN beneficiarios b ON b.id = e.beneficiario_id
  JOIN donaciones d ON d.id = e.donacion_id
  JOIN usuarios u ON u.id = e.voluntario_id`;

export const insertar = async ({ beneficiario_id, donacion_id, voluntario_id, solicitud_id = null, cantidad, observacion = null }, cliente) => {
  const { rows } = await correr(cliente)(
    `INSERT INTO entregas (beneficiario_id, donacion_id, voluntario_id, solicitud_id, cantidad, observacion)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [beneficiario_id, donacion_id, voluntario_id, solicitud_id, cantidad, observacion]
  );
  return rows[0];
};

export const ultimaEntregaDeBeneficiario = async (beneficiario_id, cliente) => {
  const { rows } = await correr(cliente)(
    `SELECT *, (CURRENT_DATE - fecha_entrega::date)::int AS dias_desde
     FROM entregas WHERE beneficiario_id = $1 ORDER BY fecha_entrega DESC LIMIT 1`,
    [beneficiario_id]
  );
  return rows[0] || null;
};

export const recientes = async () => {
  const { rows } = await query(
    `${seleccionEntregas} WHERE e.fecha_entrega >= now() - interval '14 days' ORDER BY e.fecha_entrega DESC`
  );
  return rows;
};

export const historial = async (pagina = 1, limite = 10) => {
  const paginaActual = Math.max(Number(pagina) || 1, 1);
  const porPagina = Math.min(Math.max(Number(limite) || 10, 1), 100);
  const { rows: [{ total }] } = await query('SELECT COUNT(*)::int AS total FROM entregas');
  const { rows } = await query(
    `${seleccionEntregas} ORDER BY e.fecha_entrega DESC LIMIT $1 OFFSET $2`,
    [porPagina, (paginaActual - 1) * porPagina]
  );
  return { items: rows, total, pagina: paginaActual, limite: porPagina, paginas: Math.ceil(total / porPagina) };
};

export const mias = async (voluntario_id) => {
  const { rows } = await query(
    `${seleccionEntregas} WHERE e.voluntario_id = $1 ORDER BY e.fecha_entrega DESC`,
    [voluntario_id]
  );
  return rows;
};

export const entregasPorMes = async () => {
  const { rows } = await query(
    `SELECT to_char(date_trunc('month', fecha_entrega), 'YYYY-MM') AS mes,
            COUNT(*)::int AS total_entregas,
            COALESCE(SUM(cantidad), 0)::int AS total_unidades
     FROM entregas
     WHERE fecha_entrega >= date_trunc('month', now()) - interval '11 months'
     GROUP BY 1 ORDER BY 1`
  );
  return rows;
};

export const totales = async () => {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total_entregas,
            COALESCE(SUM(cantidad), 0)::int AS total_unidades,
            COUNT(DISTINCT beneficiario_id)::int AS familias_ayudadas,
            COUNT(*) FILTER (WHERE fecha_entrega >= now() - interval '30 days')::int AS entregas_30_dias
     FROM entregas`
  );
  return rows[0];
};