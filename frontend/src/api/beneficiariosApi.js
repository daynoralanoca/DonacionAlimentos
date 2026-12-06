import client, { datos } from './client.js';

export const beneficiariosApi = {
  listar: async () => datos(await client.get('/beneficiarios')),
  obtener: async (id) => datos(await client.get(`/beneficiarios/${id}`)),
  crear: async (payload) => datos(await client.post('/beneficiarios', payload)),
  actualizar: async (id, payload) => datos(await client.put(`/beneficiarios/${id}`, payload)),
  eliminar: async (id) => datos(await client.delete(`/beneficiarios/${id}`)),
};