import 'dotenv/config';
import pg from 'pg';

pg.types.setTypeParser(1082, (valor) => valor);

const { Pool } = pg;

const configuracion = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'ComparteDonacion',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD
};

export const pool = new Pool(configuracion);

pool.on('error', (error) => console.error('Error inesperado en la conexión a la base de datos:', error.message));

export const query = (texto, parametros = []) => pool.query(texto, parametros);

export const probarConexion = async () => {
  try {
    await pool.query('SELECT 1');
    console.log(`Conectado a la base de datos "${configuracion.database}" en ${configuracion.host}:${configuracion.port}`);
    return true;
  } catch (error) {
    console.error(
      `No se pudo conectar a la base de datos "${configuracion.database}" en ${configuracion.host}:${configuracion.port}. ` +
      `Verifica que PostgreSQL esté activo, que la base exista en pgAdmin (servidor "Dona Alimentos") y que el .env sea correcto. Detalle: ${error.message}`
    );
    return false;
  }
};