import client, { datos } from './client.js';

export const donacionesApi = {
  crear: async (payload) => datos(await client.post('/donaciones', payload)),
  listar: async (params = {}) => datos(await client.get('/donaciones', { params })),
  mias: async () => datos(await client.get('/donaciones/mias')),
  obtener: async (id) => datos(await client.get(`/donaciones/${id}`)),
  actualizar: async (id, payload) => datos(await client.put(`/donaciones/${id}`, payload)),
  eliminar: async (id) => datos(await client.delete(`/donaciones/${id}`)),
  recibir: async (id) => datos(await client.patch(`/donaciones/${id}/recibir`)),
};