import { pool, query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

const formatearFecha = (fecha) =>
  new Date(fecha).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' });

export const registrarEntrega = async ({
  beneficiario_id,
  donacion_id,
  cantidad,
  voluntario_id,
  solicitud_id = null,
  observacion = null,
}) => {
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');

    const { rows: [donacion] } = await cliente.query(
      `SELECT *, (fecha_vencimiento < CURRENT_DATE) AS vencida
       FROM donaciones WHERE id = $1 FOR UPDATE`,
      [donacion_id],
    );
    if (!donacion) throw new AppError('La donación indicada no existe', 404);

    // R1: no entregar productos vencidos ni no disponibles
    if (donacion.vencida || donacion.estado === 'vencida') {
      throw new AppError('No se pueden entregar productos vencidos', 409);
    }
    if (donacion.estado !== 'disponible') {
      throw new AppError(`La donación no está disponible para entrega (estado: ${donacion.estado})`, 409);
    }

    // R2: no entregar más de lo disponible
    if (cantidad > donacion.cantidad_disponible) {
      throw new AppError(
        `Cantidad insuficiente: solo hay ${donacion.cantidad_disponible} unidad(es) disponible(s) de ${donacion.producto}`,
        409,
      );
    }

    // R3: no duplicar entregas a la misma familia dentro del período definido
    const dias = Number(process.env.DIAS_ENTRE_ENTREGAS) || 15;
    const { rows: [beneficiario] } = await cliente.query(
      'SELECT id, nombre, activo FROM beneficiarios WHERE id = $1 FOR UPDATE',
      [beneficiario_id],
    );
    if (!beneficiario) throw new AppError('El beneficiario indicado no existe', 404);
    if (!beneficiario.activo) throw new AppError('El beneficiario está inactivo y no puede recibir entregas', 409);

    const { rows: [reciente] } = await cliente.query(
      `SELECT fecha_entrega, fecha_entrega + make_interval(days => $2::int) AS disponible_desde
       FROM entregas
       WHERE beneficiario_id = $1 AND fecha_entrega > now() - make_interval(days => $2::int)
       ORDER BY fecha_entrega DESC LIMIT 1`,
      [beneficiario_id, dias],
    );
    if (reciente) {
      throw new AppError(
        `${beneficiario.nombre} ya recibió una entrega el ${formatearFecha(reciente.fecha_entrega)}. Podrá recibir otra a partir del ${formatearFecha(reciente.disponible_desde)} (cada ${dias} días)`,
        409,
      );
    }

    if (solicitud_id) {
      const { rowCount } = await cliente.query(
        `UPDATE solicitudes SET estado = 'atendida' WHERE id = $1 AND estado = 'aprobada'`,
        [solicitud_id],
      );
      if (!rowCount) throw new AppError('La solicitud no existe o no está aprobada', 409);
    }

    const { rows: [entrega] } = await cliente.query(
      `INSERT INTO entregas (beneficiario_id, donacion_id, voluntario_id, solicitud_id, cantidad, observacion)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [beneficiario_id, donacion_id, voluntario_id, solicitud_id, cantidad, observacion],
    );

    await cliente.query(
      `UPDATE donaciones
       SET cantidad_disponible = cantidad_disponible - $1::int,
           estado = CASE WHEN cantidad_disponible - $1::int = 0 THEN 'agotada' ELSE estado END
       WHERE id = $2`,
      [cantidad, donacion_id],
    );

    await cliente.query('COMMIT');
    return entrega;
  } catch (error) {
    try {
      await cliente.query('ROLLBACK');
    } catch (errorRollback) {
      console.error('Falló el ROLLBACK:', errorRollback.message);
    }
    throw error;
  } finally {
    cliente.release();
  }
};

export const marcarDonacionesVencidas = async () => {
  const { rowCount } = await query(
    `UPDATE donaciones SET estado = 'vencida'
     WHERE fecha_vencimiento < CURRENT_DATE AND estado IN ('disponible', 'pendiente_recepcion')`,
  );
  return rowCount;
};