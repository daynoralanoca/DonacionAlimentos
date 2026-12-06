import 'dotenv/config';
import app from './app.js';
import { probarConexion } from '../src/config/db.js';
import { marcarDonacionesVencidas } from './services/entregas.service.js';

const puerto = process.env.PORT || 4000;

const iniciar = async () => {
  await probarConexion();
  app.listen(puerto, () => console.log(`API Banco Alimentario en http://localhost:${puerto}`));
};

iniciar();