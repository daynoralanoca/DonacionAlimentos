import * as donacionModel from '../models/donacion.model.js';
import * as sedeModel from '../models/sede.model.js';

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
  const { estado, tipo } = req.query;
  res.json({ ok: true, data: await donacionModel.listar({ estado, tipo }) });
});

export const listarMias = envolver(async (req, res) => {
  res.json({ ok: true, data: await donacionModel.listarPorDonante(req.usuario.id) });
});

export const obtener = envolver(async (req, res) => {
  const donacion = await donacionModel.buscarPorId(leerId(req));
  if (!donacion) throw fallo('Donación no encontrada', 404);
  if (req.usuario.rol === 'donador' && donacion.donante_id !== req.usuario.id) {
    throw fallo('No tienes permiso para ver esta donación', 403);
  }
  res.json({ ok: true, data: donacion });
});

export const crear = envolver(async (req, res) => {
  const { nombre_donante, producto, tipo, cantidad, unidad, fecha_vencimiento, descripcion } = req.body;
  const directa = ['voluntario', 'administrador'].includes(req.usuario.rol) && (req.body.directa === true || req.body.directa === 'true');
  const donacion = await donacionModel.crear({
    donante_id: directa ? null : req.usuario.id,
    nombre_donante,
    producto,
    tipo: tipo || 'general',
    cantidad,
    unidad: unidad || 'unidades',
    fecha_vencimiento,
    descripcion: descripcion || null,
    estado: directa ? 'disponible' : 'pendiente_recepcion',
    registrada_por: directa ? req.usuario.id : null
  });
  const sedes = directa ? [] : await sedeModel.listar();
  res.status(201).json({
    ok: true,
    data: { donacion, sedes },
    message: directa
      ? 'Donación directa registrada en el inventario'
      : '¡Gracias por tu donación! Llévala a una de nuestras sedes para que sea recibida.'
  });
});

export const actualizar = envolver(async (req, res) => {
  const donacion = await donacionModel.actualizar(leerId(req), req.body);
  if (!donacion) throw fallo('Donación no encontrada', 404);
  res.json({ ok: true, data: donacion, message: 'Donación actualizada' });
});

export const eliminar = envolver(async (req, res) => {
  let eliminada;
  try {
    eliminada = await donacionModel.eliminar(leerId(req));
  } catch (error) {
    if (error.code === '23503') throw fallo('No se puede eliminar la donación porque tiene entregas registradas', 409);
    throw error;
  }
  if (!eliminada) throw fallo('Donación no encontrada', 404);
  res.json({ ok: true, data: null, message: 'Donación eliminada' });
});

export const recibir = envolver(async (req, res) => {
  const id = leerId(req);
  const donacion = await donacionModel.marcarRecibida(id, req.usuario.id);
  if (!donacion) {
    const existente = await donacionModel.buscarPorId(id);
    throw existente
      ? fallo('La donación no está pendiente de recepción', 409)
      : fallo('Donación no encontrada', 404);
  }
  res.json({ ok: true, data: donacion, message: 'Recepción confirmada, la donación ya está en el inventario' });
});