import client, { datos } from './client.js';

export const normalizarEntrega = (e) => ({
  id: e.id,
  fecha: e.fecha_entrega ?? e.fecha,
  familia: e.familia ?? e.beneficiario_nombre ?? e.beneficiario ?? '—',
  direccion: e.direccion ?? e.beneficiario_direccion ?? '',
  producto: e.producto ?? e.donacion_producto ?? '—',
  cantidad: e.cantidad,
  voluntario: e.voluntario ?? e.voluntario_nombre ?? '—',
});

const aLista = (d) => (Array.isArray(d) ? d : d?.items ?? d?.data ?? d?.rows ?? d?.entregas ?? []);

export const entregasApi = {
  crear: async (payload) => datos(await client.post('/entregas', payload)),
  recientes: async () => aLista(datos(await client.get('/entregas/recientes'))).map(normalizarEntrega),
  mias: async () => aLista(datos(await client.get('/entregas/mias'))).map(normalizarEntrega),
  historial: async ({ page = 1, limit = 15 } = {}) => {
    const d = datos(await client.get('/entregas/historial', { params: { page, limit } }));
    const items = aLista(d).map(normalizarEntrega);
    const total = Number(d?.total ?? d?.count ?? items.length);
    const paginas = Number(d?.paginas ?? d?.totalPages ?? d?.total_pages ?? Math.max(1, Math.ceil(total / limit)));
    return { items, total, paginas, page };
  },
};