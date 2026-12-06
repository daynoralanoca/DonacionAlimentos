import * as usuarioModel from '../models/usuario.model.js';

const rolesValidos = ['donador', 'voluntario', 'administrador'];

const envolver = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (error) {
    next(error);
  }
};
const fallo = (mensaje, status) => Object.assign(new Error(mensaje), { status, statusCode: status });

export const estadisticasMias = envolver(async (req, res) => {
  res.json({ ok: true, data: await usuarioModel.estadisticasAnio(req.usuario.id) });
});

export const subirFoto = envolver(async (req, res) => {
  if (!req.file) throw fallo('Debes enviar una imagen válida (png, jpg o webp) en el campo "foto"', 400);
  const usuario = await usuarioModel.actualizarFoto(req.usuario.id, `/uploads/${req.file.filename}`);
  res.json({ ok: true, data: usuario, message: 'Foto actualizada' });
});

export const listar = envolver(async (req, res) => {
  const rol = req.query.rol || 'voluntario';
  if (!rolesValidos.includes(rol)) throw fallo('Rol inválido', 400);
  res.json({ ok: true, data: await usuarioModel.listarPorRol(rol) });
});