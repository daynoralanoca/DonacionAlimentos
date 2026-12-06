import { AppError } from '../utils/AppError.js';

const responder = (res, status, message, errors) =>
  res.status(status).json({ ok: false, message, ...(errors && { errors }) });

export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) return responder(res, err.status, err.message, err.errors);
  if (err.code === '23505') return responder(res, 409, 'Ya existe un registro con esos datos');
  if (err.code === '23503') {
    return responder(res, 400, 'Referencia inválida: el registro relacionado no existe');
  }
  if (err.code === '23514') return responder(res, 400, 'Hay valores fuera del rango permitido');
  if (err.type === 'entity.parse.failed') return responder(res, 400, 'El cuerpo de la petición no es un JSON válido');
  if (err.name === 'MulterError') return responder(res, 400, err.message);

  console.error('[ERROR]', err);
  return responder(res, 500, 'Ocurrió un error interno. Intenta nuevamente más tarde');
};  