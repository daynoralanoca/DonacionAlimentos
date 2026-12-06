import { query, pool } from '../config/db.js';

const fallo = (mensaje, status) => Object.assign(new Error(mensaje), { status, statusCode: status });

export const crear = async ({ usuario_id, nombre, direccion, correo, condiciones = null, miembros_familia = 1, ingreso_mensual = 0, alimentos_necesarios = null }) => {
  const { rows } = await query(
    `INSERT INTO solicitudes (usuario_id, nombre, direccion, correo, condiciones, miembros_familia, ingreso_mensual, alimentos_necesarios)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [usuario_id, nombre, direccion, correo, condiciones, miembros_familia, ingreso_mensual, alimentos_necesarios]
  );
  return rows[0];
};

export const listar = async (estado) => {
  const { rows } = await query(
    `SELECT s.*, (v.nombre || ' ' || v.apellido) AS voluntario
     FROM solicitudes s LEFT JOIN usuarios v ON v.id = s.voluntario_id
     WHERE ($1::text IS NULL OR s.estado = $1)
     ORDER BY s.creado_en DESC`,
    [estado || null]
  );
  return rows;
};

export const buscarPorId = async (id) => {
  const { rows } = await query('SELECT * FROM solicitudes WHERE id = $1', [id]);
  return rows[0] || null;
};

export const cambiarEstado = async (id, estado) => {
  const { rows } = await query('UPDATE solicitudes SET estado = $2 WHERE id = $1 RETURNING *', [id, estado]);
  return rows[0] || null;
};

export const asignarVoluntario = async (id, voluntario_id) => {
  const { rows } = await query('UPDATE solicitudes SET voluntario_id = $2 WHERE id = $1 RETURNING *', [id, voluntario_id]);
  return rows[0] || null;
};

export const listarAsignadas = async (voluntario_id) => {
  const { rows } = await query(
    `SELECT s.*, b.id AS beneficiario_id
     FROM solicitudes s LEFT JOIN beneficiarios b ON b.solicitud_id = s.id
     WHERE s.voluntario_id = $1 AND s.estado = 'aprobada'
     ORDER BY s.revisada_en DESC`,
    [voluntario_id]
  );
  return rows;
};

export const rechazar = async (id, { motivo, revisada_por }) => {
  const { rows } = await query(
    `UPDATE solicitudes SET estado = 'rechazada', motivo_rechazo = $2, revisada_por = $3, revisada_en = now()
     WHERE id = $1 AND estado = 'pendiente' RETURNING *`,
    [id, motivo, revisada_por]
  );
  return rows[0] || null;
};

export const contarPorEstado = async () => {
  const { rows } = await query('SELECT estado, COUNT(*)::int AS total FROM solicitudes GROUP BY estado');
  const conteo = { pendiente: 0, aprobada: 0, rechazada: 0, atendida: 0 };
  rows.forEach((fila) => { conteo[fila.estado] = fila.total; });
  return conteo;
};

export const aprobar = async (id, { voluntario_id, revisada_por }) => {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    const { rows: [solicitud] } = await cliente.query('SELECT * FROM solicitudes WHERE id = $1 FOR UPDATE', [id]);
    if (!solicitud) throw fallo('Solicitud no encontrada', 404);
    if (solicitud.estado !== 'pendiente') throw fallo('La solicitud ya fue revisada', 409);

    let asignado = voluntario_id || null;
    if (asignado) {
      const { rowCount } = await cliente.query(`SELECT 1 FROM usuarios WHERE id = $1 AND rol = 'voluntario'`, [asignado]);
      if (!rowCount) throw fallo('El voluntario indicado no existe o no tiene rol de voluntario', 400);
    } else {
      const { rows: [menor] } = await cliente.query(
        `SELECT u.id FROM usuarios u
         LEFT JOIN solicitudes s ON s.voluntario_id = u.id AND s.estado = 'aprobada'
         WHERE u.rol = 'voluntario'
         GROUP BY u.id ORDER BY COUNT(s.id) ASC, u.id ASC LIMIT 1`
      );
      if (!menor) throw fallo('No hay voluntarios disponibles para asignar la solicitud', 409);
      asignado = menor.id;
    }

    const { rows: [existente] } = await cliente.query(
      'SELECT id FROM beneficiarios WHERE lower(correo) = lower($1) ORDER BY id LIMIT 1',
      [solicitud.correo]
    );
    const datosBeneficiario = [
      solicitud.nombre, solicitud.direccion, solicitud.correo, solicitud.miembros_familia,
      solicitud.ingreso_mensual, solicitud.condiciones, solicitud.id
    ];
    const { rows: [beneficiario] } = existente
      ? await cliente.query(
          `UPDATE beneficiarios SET nombre = $1, direccion = $2, correo = $3, miembros_familia = $4,
                  ingreso_mensual = $5, condiciones = $6, solicitud_id = $7, activo = true
           WHERE id = $8 RETURNING *`,
          [...datosBeneficiario, existente.id]
        )
      : await cliente.query(
          `INSERT INTO beneficiarios (nombre, direccion, correo, miembros_familia, ingreso_mensual, condiciones, solicitud_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
          datosBeneficiario
        );

    const { rows: [aprobada] } = await cliente.query(
      `UPDATE solicitudes SET estado = 'aprobada', voluntario_id = $2, revisada_por = $3, revisada_en = now()
       WHERE id = $1 RETURNING *`,
      [id, asignado, revisada_por]
    );
    await cliente.query('COMMIT');
    return { solicitud: aprobada, beneficiario };
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }
};