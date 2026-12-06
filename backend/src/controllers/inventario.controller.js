import * as donacionModel from '../models/donacion.model.js';

const envolver = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (error) {
    next(error);
  }
};

export const listar = envolver(async (req, res) => {
  await donacionModel.marcarVencidas();
  res.json({ ok: true, data: await donacionModel.inventario() });
});

export const alertas = envolver(async (req, res) => {
  await donacionModel.marcarVencidas();
  res.json({ ok: true, data: await donacionModel.alertas() });
});