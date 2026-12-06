import { query } from '../config/db.js';

const camposEditables = ['nombre', 'direccion', 'correo', 'miembros_familia', 'ingreso_mensual', 'condiciones', 'activo'];

export const listar = async (soloActivos = true) => {
  const { rows } = await query(
    'SELECT * FROM beneficiarios WHERE ($1::boolean = false OR activo = true) ORDER BY nombre',
    [soloActivos]
  );
  return rows;
};

export const buscarPorId = async (id) => {
  const { rows } = await query('SELECT * FROM beneficiarios WHERE id = $1', [id]);
  return rows[0] || null;
};

export const crear = async ({ nombre, direccion, correo = null, miembros_familia = 1, ingreso_mensual = 0, condiciones = null }) => {
  const { rows } = await query(
    `INSERT INTO beneficiarios (nombre, direccion, correo, miembros_familia, ingreso_mensual, condiciones)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [nombre, direccion, correo, miembros_familia, ingreso_mensual, condiciones]
  );
  return rows[0];
};

export const actualizar = async (id, campos) => {
  const asignaciones = [];
  const valores = [];
  camposEditables.forEach((campo) => {
    if (campos[campo] === undefined) return;
    valores.push(campos[campo]);
    asignaciones.push(`${campo} = $${valores.length}`);
  });
  if (!asignaciones.length) return buscarPorId(id);
  valores.push(id);
  const { rows } = await query(
    `UPDATE beneficiarios SET ${asignaciones.join(', ')} WHERE id = $${valores.length} RETURNING *`,
    valores
  );
  return rows[0] || null;
};

export const desactivar = async (id) => {
  const { rows } = await query('UPDATE beneficiarios SET activo = false WHERE id = $1 RETURNING *', [id]);
  return rows[0] || null;
};

export const contarActivos = async () => {
  const { rows } = await query('SELECT COUNT(*)::int AS total FROM beneficiarios WHERE activo = true');
  return rows[0].total;
};