import client, { datos } from './client.js';

export const reportesApi = {
  resumen: async () => datos(await client.get('/reportes/resumen')),
  porVencer: async () => datos(await client.get('/reportes/por-vencer')),
  entregasPorMes: async () => datos(await client.get('/reportes/entregas-por-mes')),
};