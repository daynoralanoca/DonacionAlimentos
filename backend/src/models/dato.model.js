import { query } from '../config/db.js';

export const listar = async () => {
  const { rows } = await query('SELECT * FROM datos_curiosos ORDER BY id');
  return rows;
};