import { body } from 'express-validator';

export const camposFamilia = [
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio').isLength({ max: 120 }).withMessage('El nombre es demasiado largo'),
  body('direccion').trim().notEmpty().withMessage('La dirección (nombre de la calle) es obligatoria').isLength({ max: 150 }).withMessage('La dirección es demasiado larga'),
  body('correo').trim().toLowerCase().isEmail().withMessage('Ingresa un correo válido'),
  body('miembros_familia').isInt({ min: 1 }).withMessage('Indica cuántas personas viven en el hogar (mínimo 1)').toInt(),
  body('ingreso_mensual').isFloat({ min: 0 }).withMessage('El ingreso mensual debe ser un número mayor o igual a 0').toFloat(),
  body('condiciones').trim().notEmpty().withMessage('Describe las condiciones en las que vive').isLength({ max: 500 }).withMessage('Las condiciones admiten máximo 500 caracteres'),
];

export const validarBeneficiario = camposFamilia;