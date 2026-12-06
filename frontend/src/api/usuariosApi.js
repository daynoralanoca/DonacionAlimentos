import client, { datos } from './client.js';

export const usuariosApi = {
  estadisticasMe: async () => datos(await client.get('/usuarios/me/estadisticas')),
  subirFoto: async (archivo) => {
    const form = new FormData();
    form.append('foto', archivo);
    return datos(await client.patch('/usuarios/me/foto', form));
  },
  listar: async (params = {}) => datos(await client.get('/usuarios', { params })),
};