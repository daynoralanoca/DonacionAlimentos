import { query } from '../config/db.js';

const diasAlerta = () => Number(process.env.DIAS_ALERTA_VENCIMIENTO) || 7;

const camposEditables = ['nombre_donante', 'producto', 'tipo', 'cantidad', 'unidad', 'fecha_vencimiento', 'descripcion', 'estado'];

const consultaInventario = `
  SELECT d.*,
         (d.fecha_vencimiento - CURRENT_DATE)::int AS dias_para_vencer,
         CASE
           WHEN d.fecha_vencimiento < CURRENT_DATE THEN 'vencido'
           WHEN d.fecha_vencimiento - CURRENT_DATE <= $1::int THEN 'por_vencer'
           ELSE 'ok'
         END AS alerta
  FROM donaciones d
  WHERE d.estado IN ('disponible', 'vencida') AND d.cantidad_disponible > 0`;

export const crear = async ({
  donante_id = null, nombre_donante, producto, tipo = 'general', cantidad, unidad = 'unidades',
  fecha_vencimiento, descripcion = null, estado = 'pendiente_recepcion', registrada_por = null
}) => {
  const { rows } = await query(
    `INSERT INTO donaciones (donante_id, nombre_donante, producto, tipo, cantidad, cantidad_disponible, unidad, fecha_vencimiento, descripcion, estado, registrada_por)
     VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [donante_id, nombre_donante, producto, tipo, cantidad, unidad, fecha_vencimiento, descripcion, estado, registrada_por]
  );
  return rows[0];
};

export const listar = async ({ estado, tipo } = {}) => {
  const { rows } = await query(
    `SELECT * FROM donaciones
     WHERE ($1::text IS NULL OR estado = $1) AND ($2::text IS NULL OR tipo = $2)
     ORDER BY creado_en DESC`,
    [estado || null, tipo || null]
  );
  return rows;
};

export const buscarPorId = async (id) => {
  const { rows } = await query('SELECT * FROM donaciones WHERE id = $1', [id]);
  return rows[0] || null;
};

export const listarPorDonante = async (donante_id) => {
  const { rows } = await query('SELECT * FROM donaciones WHERE donante_id = $1 ORDER BY creado_en DESC', [donante_id]);
  return rows;
};

export const actualizar = async (id, campos) => {
  const asignaciones = [];
  const valores = [];
  camposEditables.forEach((campo) => {
    if (campos[campo] === undefined) return;
    valores.push(campos[campo]);
    asignaciones.push(`${campo} = $${valores.length}`);
    if (campo === 'cantidad') {
      asignaciones.push(`cantidad_disponible = GREATEST(cantidad_disponible + ($${valores.length} - cantidad), 0)`);
    }
  });
  if (!asignaciones.length) return buscarPorId(id);
  valores.push(id);
  const { rows } = await query(
    `UPDATE donaciones SET ${asignaciones.join(', ')} WHERE id = $${valores.length} RETURNING *`,
    valores
  );
  return rows[0] || null;
};

export const eliminar = async (id) => {
  const { rowCount } = await query('DELETE FROM donaciones WHERE id = $1', [id]);
  return rowCount > 0;
};

export const marcarRecibida = async (id, voluntario_id) => {
  const { rows } = await query(
    `UPDATE donaciones SET estado = 'disponible', registrada_por = $2
     WHERE id = $1 AND estado = 'pendiente_recepcion' RETURNING *`,
    [id, voluntario_id]
  );
  return rows[0] || null;
};

export const marcarVencidas = async () => {
  const { rowCount } = await query(
    `UPDATE donaciones SET estado = 'vencida' WHERE estado = 'disponible' AND fecha_vencimiento < CURRENT_DATE`
  );
  return rowCount;
};

export const contarRecibidas = async () => {
  const { rows } = await query(`SELECT COUNT(*)::int AS total FROM donaciones WHERE estado <> 'pendiente_recepcion'`);
  return rows[0].total;
};

export const inventario = async () => {
  const { rows } = await query(`${consultaInventario} ORDER BY d.fecha_vencimiento ASC`, [diasAlerta()]);
  return rows;
};

export const alertas = async () => {
  const { rows } = await query(
    `SELECT * FROM (${consultaInventario}) i WHERE i.alerta <> 'ok' ORDER BY i.fecha_vencimiento ASC`,
    [diasAlerta()]
  );
  return rows;
};