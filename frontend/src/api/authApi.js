import client, { datos } from './client.js';

export const authApi = {
  login: async (credenciales) => datos(await client.post('/auth/login', credenciales)),
  register: async (payload) => datos(await client.post('/auth/register', payload)),
  forgotPassword: async (correo) => (await client.post('/auth/forgot-password', { correo })).data.message,
  me: async () => datos(await client.get('/auth/me')),
  cambiarRol: async (rol) => datos(await client.patch('/auth/rol', { rol })),
};