import * as donacionModel from '../models/donacion.model.js';
import * as entregaModel from '../models/entrega.model.js';
import * as sedeModel from '../models/sede.model.js';
import * as datoModel from '../models/dato.model.js';

const envolver = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (error) {
    next(error);
  }
};

export const estadisticas = envolver(async (req, res) => {
  const [totales, donaciones_recibidas] = await Promise.all([entregaModel.totales(), donacionModel.contarRecibidas()]);
  res.json({
    ok: true,
    data: {
      personas_en_calle: 1284,
      familias_ayudadas: totales.familias_ayudadas,
      donaciones_recibidas
    }
  });
});

export const sedes = envolver(async (req, res) => {
  res.json({ ok: true, data: await sedeModel.listar() });
});

export const datosCuriosos = envolver(async (req, res) => {
  res.json({ ok: true, data: await datoModel.listar() });
});