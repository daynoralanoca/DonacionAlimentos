import { body } from 'express-validator';
import { camposFamilia } from './beneficiarios.validator.js';

export const validarSolicitud = [
  ...camposFamilia,
  body('alimentos_necesarios').trim().notEmpty().withMessage('Indica los alimentos que necesitas').isLength({ max: 500 }).withMessage('Los alimentos necesarios admiten máximo 500 caracteres'),
];

export const validarRechazo = [
  body('motivo')
    .trim()
    .notEmpty().withMessage('El motivo del rechazo es obligatorio')
    .isLength({ min: 10 }).withMessage('El motivo debe tener al menos 10 caracteres')
    .isLength({ max: 500 }).withMessage('El motivo admite máximo 500 caracteres'),
];