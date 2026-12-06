import * as solicitudModel from '../models/solicitud.model.js';
import { enviarCorreoRechazo } from '../services/mail.service.js';

const estadosValidos = ['pendiente', 'aprobada', 'rechazada', 'atendida'];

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

export const crear = envolver(async (req, res) => {
  const { nombre, direccion, correo, condiciones, miembros_familia, ingreso_mensual, alimentos_necesarios } = req.body;
  const solicitud = await solicitudModel.crear({
    usuario_id: req.usuario.id,
    nombre,
    direccion,
    correo: correo || req.usuario.correo,
    condiciones,
    miembros_familia,
    ingreso_mensual,
    alimentos_necesarios
  });
  res.status(201).json({ ok: true, data: solicitud, message: 'Solicitud enviada, será revisada por el administrador' });
});

export const listar = envolver(async (req, res) => {
  const { estado } = req.query;
  if (estado && !estadosValidos.includes(estado)) throw fallo('Estado de solicitud inválido', 400);
  res.json({ ok: true, data: await solicitudModel.listar(estado) });
});

export const asignadas = envolver(async (req, res) => {
  res.json({ ok: true, data: await solicitudModel.listarAsignadas(req.usuario.id) });
});

export const aprobar = envolver(async (req, res) => {
  const resultado = await solicitudModel.aprobar(leerId(req), {
    voluntario_id: req.body.voluntario_id,
    revisada_por: req.usuario.id
  });
  res.json({ ok: true, data: resultado, message: 'Solicitud aprobada y asignada a un voluntario' });
});

export const rechazar = envolver(async (req, res) => {
  const id = leerId(req);
  const solicitud = await solicitudModel.rechazar(id, { motivo: req.body.motivo, revisada_por: req.usuario.id });
  if (!solicitud) {
    const existente = await solicitudModel.buscarPorId(id);
    throw existente ? fallo('La solicitud ya fue revisada', 409) : fallo('Solicitud no encontrada', 404);
  }
  let correoEnviado = true;
  try {
    await enviarCorreoRechazo(solicitud.correo, solicitud.nombre, solicitud.motivo_rechazo);
  } catch (error) {
    correoEnviado = false;
    console.error('No se pudo enviar el correo de rechazo:', error.message);
  }
  res.json({
    ok: true,
    data: { solicitud, correo_enviado: correoEnviado },
    message: correoEnviado
      ? 'Solicitud rechazada y notificada por correo'
      : 'Solicitud rechazada, pero no se pudo enviar el correo'
  });
});