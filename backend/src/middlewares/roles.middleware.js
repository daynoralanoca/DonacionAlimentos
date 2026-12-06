import { AppError } from '../utils/AppError.js';

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.usuario) return next(new AppError('No autenticado', 401));
  if (!roles.includes(req.usuario.rol)) {
    return next(new AppError('No tienes permiso para realizar esta acción', 403));
  }
  return next();
};