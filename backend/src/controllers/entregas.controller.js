import * as entregaModel from '../models/entrega.model.js';
import { registrarEntrega } from '../services/entregas.service.js';
import { ok, creado } from '../utils/respuesta.js';

export const crear = async (req, res, next) => {
  try {
    const entrega = await registrarEntrega({ ...req.body, voluntario_id: req.usuario.id });
    return creado(res, entrega, 'Entrega registrada correctamente');
  } catch (error) {
    return next(error);
  }
};

export const recientes = async (_req, res, next) => {
  try {
    return ok(res, await entregaModel.recientes(14));
  } catch (error) {
    return next(error);
  }
};

export const historial = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    return ok(res, await entregaModel.historial({ page, limit }));
  } catch (error) {
    return next(error);
  }
};

export const mias = async (req, res, next) => {
  try {
    return ok(res, await entregaModel.mias(req.usuario.id));
  } catch (error) {
    return next(error);
  }
};