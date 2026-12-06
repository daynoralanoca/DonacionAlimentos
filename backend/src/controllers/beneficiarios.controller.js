import * as beneficiarioModel from '../models/beneficiario.model.js';

const envolver = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (error) {
    next(error);
  }
};
const fallo = (mensaje, status) => Object.assign(new Error(mensaje), { status, statusCode: status });
const leerId = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw fallo('Identificador inválido', 400);
  return id;
};

export const listar = envolver(async (req, res) => {
  res.json({ ok: true, data: await beneficiarioModel.listar(req.query.todos !== 'true') });
});

export const obtener = envolver(async (req, res) => {
  const beneficiario = await beneficiarioModel.buscarPorId(leerId(req));
  if (!beneficiario) throw fallo('Beneficiario no encontrado', 404);
  res.json({ ok: true, data: beneficiario });
});

export const crear = envolver(async (req, res) => {
  const beneficiario = await beneficiarioModel.crear(req.body);
  res.status(201).json({ ok: true, data: beneficiario, message: 'Beneficiario registrado' });
});

export const actualizar = envolver(async (req, res) => {
  const beneficiario = await beneficiarioModel.actualizar(leerId(req), req.body);
  if (!beneficiario) throw fallo('Beneficiario no encontrado', 404);
  res.json({ ok: true, data: beneficiario, message: 'Beneficiario actualizado' });
});

export const eliminar = envolver(async (req, res) => {
  const beneficiario = await beneficiarioModel.desactivar(leerId(req));
  if (!beneficiario) throw fallo('Beneficiario no encontrado', 404);
  res.json({ ok: true, data: beneficiario, message: 'Beneficiario dado de baja' });
});