import client, { datos } from './client.js';

export const solicitudesApi = {
  crear: async (payload) => datos(await client.post('/solicitudes', payload)),
  listar: async (estado) => datos(await client.get('/solicitudes', { params: estado ? { estado } : {} })),
  aprobar: async (id, voluntario_id) =>
    datos(await client.patch(`/solicitudes/${id}/aprobar`, voluntario_id ? { voluntario_id } : {})),
  rechazar: async (id, motivo) => datos(await client.patch(`/solicitudes/${id}/rechazar`, { motivo })),
  asignadas: async () => datos(await client.get('/solicitudes/asignadas')),
};