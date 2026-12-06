import { body } from 'express-validator';

export const validarRegistro = [
  body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio').isLength({ max: 60 }).withMessage('El nombre es demasiado largo'),
  body('apellido').trim().notEmpty().withMessage('El apellido es obligatorio').isLength({ max: 60 }).withMessage('El apellido es demasiado largo'),
  body('correo').trim().toLowerCase().isEmail().withMessage('Ingresa un correo válido'),
  body('password')
    .isString().withMessage('La contraseña es obligatoria')
    .isLength({ min: 8 }).withMessage('La contraseña debe tener mínimo 8 caracteres')
    .matches(/[A-Za-z]/).withMessage('La contraseña debe incluir al menos una letra')
    .matches(/\d/).withMessage('La contraseña debe incluir al menos un número'),
];

export const validarLogin = [
  body('usuario').trim().notEmpty().withMessage('El usuario o correo es obligatorio'),
  body('password').notEmpty().withMessage('La contraseña es obligatoria'),
];

export const validarForgotPassword = [
  body('correo').trim().toLowerCase().isEmail().withMessage('Ingresa un correo válido'),
];

export const validarCambioRol = [
  body('rol').isIn(['voluntario', 'donador']).withMessage("El rol debe ser 'voluntario' o 'donador'"),
];