import client, { datos } from './client.js';

export const publicoApi = {
  estadisticas: async () => datos(await client.get('/publico/estadisticas')),
  sedes: async () => datos(await client.get('/publico/sedes')),
  datosCuriosos: async () => datos(await client.get('/publico/datos-curiosos')),
};