import { query } from '../config/db.js';

const publicas = 'id, nombre, apellido, usuario, correo, rol, foto_url, creado_en';

export const buscarPorId = async (id) => {
  const { rows } = await query(`SELECT ${publicas} FROM usuarios WHERE id = $1`, [id]);
  return rows[0] || null;
};

export const buscarPorCorreo = async (correo) => {
  const { rows } = await query('SELECT * FROM usuarios WHERE lower(correo) = lower($1)', [correo]);
  return rows[0] || null;
};

export const buscarPorUsuario = async (usuario) => {
  const { rows } = await query('SELECT * FROM usuarios WHERE lower(usuario) = lower($1)', [usuario]);
  return rows[0] || null;
};

export const buscarPorUsuarioOCorreo = async (valor) => {
  const { rows } = await query(
    'SELECT * FROM usuarios WHERE lower(usuario) = lower($1) OR lower(correo) = lower($1) LIMIT 1',
    [valor]
  );
  return rows[0] || null;
};

export const crear = async ({ nombre, apellido = '', usuario, correo, password_hash, rol = 'donador' }) => {
  const { rows } = await query(
    `INSERT INTO usuarios (nombre, apellido, usuario, correo, password_hash, rol)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${publicas}`,
    [nombre, apellido, usuario, correo, password_hash, rol]
  );
  return rows[0];
};

export const actualizarRol = async (id, rol) => {
  const { rows } = await query(`UPDATE usuarios SET rol = $2 WHERE id = $1 RETURNING ${publicas}`, [id, rol]);
  return rows[0] || null;
};

export const actualizarFoto = async (id, foto_url) => {
  const { rows } = await query(`UPDATE usuarios SET foto_url = $2 WHERE id = $1 RETURNING ${publicas}`, [id, foto_url]);
  return rows[0] || null;
};

export const actualizarPassword = async (id, password_hash) => {
  const { rowCount } = await query('UPDATE usuarios SET password_hash = $2 WHERE id = $1', [id, password_hash]);
  return rowCount > 0;
};

export const listarPorRol = async (rol) => {
  const { rows } = await query(
    `SELECT u.id, u.nombre, u.apellido, u.usuario, u.correo, u.rol, u.foto_url,
            (SELECT COUNT(*)::int FROM solicitudes s WHERE s.voluntario_id = u.id AND s.estado = 'aprobada') AS asignaciones
     FROM usuarios u WHERE u.rol = $1 ORDER BY u.nombre`,
    [rol]
  );
  return rows;
};

export const estadisticasAnio = async (id) => {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total_donaciones,
            COALESCE(SUM(cantidad), 0)::int AS total_unidades,
            MAX(creado_en) AS ultima_donacion
     FROM donaciones
     WHERE donante_id = $1 AND EXTRACT(YEAR FROM creado_en) = EXTRACT(YEAR FROM CURRENT_DATE)`,
    [id]
  );
  return rows[0];
};