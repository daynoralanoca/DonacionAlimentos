import { Router } from 'express';
import * as controlador from '../controllers/donaciones.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { validarDonacion } from '../validators/donaciones.validator.js';

const router = Router();

router.get('/', authenticate, authorize('voluntario', 'administrador'), controlador.listar);
router.get('/mias', authenticate, authorize('donador'), controlador.listarMias);
router.get('/:id', authenticate, controlador.obtener);
router.post('/', authenticate, validarDonacion, validate, controlador.crear);
router.put('/:id', authenticate, authorize('voluntario', 'administrador'), validarDonacion, validate, controlador.actualizar);
router.delete('/:id', authenticate, authorize('administrador'), controlador.eliminar);
router.patch('/:id/recibir', authenticate, authorize('voluntario'), controlador.recibir);

export default router;