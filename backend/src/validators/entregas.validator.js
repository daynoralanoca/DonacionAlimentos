import { body } from 'express-validator';

export const validarEntrega = [
  body('beneficiario_id').isInt({ min: 1 }).withMessage('El beneficiario es obligatorio').toInt(),
  body('donacion_id').isInt({ min: 1 }).withMessage('La donación es obligatoria').toInt(),
  body('cantidad').isInt({ min: 1 }).withMessage('La cantidad debe ser un número entero mayor a 0').toInt(),
  body('solicitud_id').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('La solicitud no es válida').toInt(),
  body('observacion').optional({ values: 'falsy' }).trim().isLength({ max: 300 }).withMessage('La observación admite máximo 300 caracteres'),
];