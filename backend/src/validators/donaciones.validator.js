import { body } from 'express-validator';

const noEsPasada = (valor) => {
  const [anio, mes, dia] = String(valor).slice(0, 10).split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  if (fecha < hoy) throw new Error('La fecha de vencimiento no puede ser anterior a hoy');
  return true;
};

export const validarDonacion = [
  body('nombre_donante').trim().notEmpty().withMessage('El nombre del donante es obligatorio').isLength({ max: 120 }).withMessage('El nombre del donante es demasiado largo'),
  body('producto').trim().notEmpty().withMessage('El producto es obligatorio').isLength({ max: 120 }).withMessage('El nombre del producto es demasiado largo'),
  body('tipo').trim().notEmpty().withMessage('El tipo de producto es obligatorio'),
  body('cantidad').isInt({ min: 1 }).withMessage('La cantidad debe ser un número entero mayor a 0').toInt(),
  body('fecha_vencimiento')
    .notEmpty().withMessage('La fecha de vencimiento es obligatoria')
    .isISO8601().withMessage('La fecha de vencimiento no es válida (use AAAA-MM-DD)')
    .bail()
    .custom(noEsPasada),
  body('descripcion').optional({ values: 'falsy' }).trim().isLength({ max: 300 }).withMessage('La descripción admite máximo 300 caracteres'),
];