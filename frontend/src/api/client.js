import axios from 'axios';

export const TOKEN_KEY = 'ba_token';
export const USER_KEY = 'ba_usuario';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const ORIGEN = API_URL.replace(/\/api\/?$/, '');

const client = axios.create({ baseURL: API_URL, timeout: 15000 });

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const url = error.config?.url || '';
    const silencioso = url.includes('/auth/login') || url.includes('/auth/me');
    if (error.response?.status === 401 && !silencioso) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      if (!window.location.pathname.startsWith('/login')) window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

export const datos = (respuesta) => respuesta.data.data;

export const urlArchivo = (ruta) => {
  if (!ruta) return '';
  return /^https?:\/\//.test(ruta) ? ruta : `${ORIGEN}${ruta}`;
};

export const estadoDeError = (error) => error?.response?.status ?? 0;

export const mensajeDeError = (error) => {
  if (!error?.response) {
    return error?.code === 'ECONNABORTED'
      ? 'La solicitud tardó demasiado. Intenta de nuevo.'
      : 'No se pudo conectar con el servidor. Revisa tu conexión.';
  }
  const { status, data } = error.response;
  if (status === 403) return data?.message || 'No tienes permiso para realizar esta acción.';
  if (status >= 500) return 'Tuvimos un problema de nuestro lado. Intenta nuevamente en unos minutos.';
  return data?.message || 'Ocurrió un error inesperado.';
};

export const erroresDeCampos = (error) =>
  (error?.response?.data?.errors || []).reduce((acc, e) => ({ ...acc, [e.campo]: e.mensaje }), {});

export default client;