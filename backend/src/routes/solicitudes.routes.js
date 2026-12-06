import { Router } from 'express';
import * as controlador from '../controllers/solicitudes.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/roles.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { validarSolicitud, validarRechazo } from '../validators/solicitudes.validator.js';

const router = Router();

router.post('/', authenticate, validarSolicitud, validate, controlador.crear);
router.get('/asignadas', authenticate, authorize('voluntario'), controlador.asignadas);
router.get('/', authenticate, authorize('administrador'), controlador.listar);
router.patch('/:id/aprobar', authenticate, authorize('administrador'), controlador.aprobar);
router.patch('/:id/rechazar', authenticate, authorize('administrador'), validarRechazo, validate, controlador.rechazar);

export default router;