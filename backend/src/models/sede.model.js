import { query } from '../config/db.js';

export const listar = async () => {
  const { rows } = await query('SELECT * FROM sedes ORDER BY id');
  return rows;
};