import client, { datos } from './client.js';

export const inventarioApi = {
  listar: async () => datos(await client.get('/inventario')),
  alertas: async () => datos(await client.get('/inventario/alertas')),
};